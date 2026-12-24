import fs from "node:fs";
import path from "node:path";
import type { Job } from "@/data/jobs";
import { isServerless } from "@/lib/runtime";

/**
 * Persistent storage for the hosted (Netlify) deployment.
 *
 * A Netlify function has a read-only filesystem, so neither the `.data/` store
 * nor the committed snapshot can receive new jobs there. Netlify Blobs is the
 * platform's durable key/value store and needs no extra credentials, so hosted
 * jobs, the aggregation cursor, the failure log and the run lock all live there.
 *
 * Off Netlify the same API is backed by a small JSON file under `.data/`, which
 * makes the exact production code path testable locally.
 *
 * Every call is bounded: these reads happen inside a page render, and an
 * unbounded one takes the whole function down with it.
 */

const STORE_NAME = "ethioserahub";
const JOBS_KEY = "jobs";
/** Written by earlier builds; still read so no posted job is lost on upgrade. */
const LEGACY_JOBS_KEY = "telegram-jobs";
const MAX_JOBS = 1200;

const PAGE_TIMEOUT_MS = 1500;
const WRITE_TIMEOUT_MS = 5000;
const COOLDOWN_MS = 60_000;

const DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_FILE = path.join(DATA_DIR, "hosted-kv.json");

let disabledUntil = 0;

export type KV = {
  kind: "blobs" | "file";
  get<T>(key: string, timeoutMs?: number): Promise<T | null>;
  /** Resolves true when the value was written (or created, for `onlyIfNew`). */
  set(key: string, value: unknown, options?: { onlyIfNew?: boolean; timeoutMs?: number }): Promise<boolean>;
  delete(key: string, timeoutMs?: number): Promise<void>;
};

function bounded<T>(work: Promise<T>, label: string, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

async function blobStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

const blobsKv: KV = {
  kind: "blobs",
  async get<T>(key: string, timeoutMs = PAGE_TIMEOUT_MS) {
    const store = await bounded(blobStore(), "blobs connect", timeoutMs);
    const value = await bounded(store.get(key, { type: "json" }), `blobs get ${key}`, timeoutMs);
    return (value ?? null) as T | null;
  },
  async set(key, value, options = {}) {
    const timeoutMs = options.timeoutMs ?? PAGE_TIMEOUT_MS;
    const store = await bounded(blobStore(), "blobs connect", timeoutMs);
    const result: any = await bounded(
      store.setJSON(key, value, options.onlyIfNew ? { onlyIfNew: true } : undefined),
      `blobs set ${key}`,
      timeoutMs,
    );
    return Boolean(result?.modified ?? true);
  },
  async delete(key, timeoutMs = PAGE_TIMEOUT_MS) {
    const store = await bounded(blobStore(), "blobs connect", timeoutMs);
    await bounded(store.delete(key), `blobs delete ${key}`, timeoutMs);
  },
};

function readLocal(): Record<string, unknown> {
  try {
    if (!fs.existsSync(LOCAL_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function writeLocal(data: Record<string, unknown>) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    /* read-only host: nothing else to do */
  }
}

const fileKv: KV = {
  kind: "file",
  async get<T>(key: string) {
    return (readLocal()[key] ?? null) as T | null;
  },
  async set(key, value, options = {}) {
    const data = readLocal();
    if (options.onlyIfNew && data[key] !== undefined) return false;
    data[key] = value;
    writeLocal(data);
    return true;
  },
  async delete(key) {
    const data = readLocal();
    delete data[key];
    writeLocal(data);
  },
};

/** Blobs on a hosted deploy, a local JSON file everywhere else. */
export function hostedKv(): KV {
  return isServerless() ? blobsKv : fileKv;
}

export function storageKind(): "blobs" | "file" {
  return hostedKv().kind;
}

/** Give up on hosted storage for a minute; the snapshot keeps the site serving. */
function coolDown(reason: string) {
  disabledUntil = Date.now() + COOLDOWN_MS;
  console.warn(`[hosted] storage paused for ${COOLDOWN_MS / 1000}s: ${reason}`);
}

export async function readHostedJobs(timeoutMs = PAGE_TIMEOUT_MS): Promise<Job[]> {
  if (Date.now() < disabledUntil) return [];
  try {
    const store = hostedKv();
    const current = await store.get<Job[]>(JOBS_KEY, timeoutMs);
    const data = Array.isArray(current) ? current : await store.get<Job[]>(LEGACY_JOBS_KEY, timeoutMs);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (hostedKv().kind === "blobs") coolDown((err as Error).message);
    else console.warn(`[hosted] read failed: ${(err as Error).message}`);
    return [];
  }
}

/** Replaces the hosted job list (the cron pipeline owns this key). */
export async function writeHostedJobs(jobs: Job[]): Promise<number> {
  const trimmed = jobs.slice(0, MAX_JOBS);
  await hostedKv().set(JOBS_KEY, trimmed, { timeoutMs: WRITE_TIMEOUT_MS });
  return trimmed.length;
}

/** Fails instead of returning an empty list: a mutation must never be built on
 * a failed read, or it would overwrite the whole stored feed with nothing. */
async function readJobsStrict(): Promise<Job[]> {
  const store = hostedKv();
  const current = await store.get<Job[]>(JOBS_KEY, WRITE_TIMEOUT_MS);
  const data = Array.isArray(current) ? current : await store.get<Job[]>(LEGACY_JOBS_KEY, WRITE_TIMEOUT_MS);
  return Array.isArray(data) ? data : [];
}

async function mutateJobs(work: (jobs: Job[]) => { jobs: Job[]; added?: number; removed?: number }): Promise<number> {
  try {
    const existing = await readJobsStrict();
    const next = work(existing);
    if (next.added === 0 && next.removed === 0) return 0;
    await writeHostedJobs(next.jobs);
    return next.added ?? next.removed ?? 0;
  } catch (err) {
    if (hostedKv().kind === "blobs") coolDown((err as Error).message);
    else console.warn(`[hosted] write failed: ${(err as Error).message}`);
    return 0;
  }
}

export async function appendHostedJobs(jobs: Job[]): Promise<number> {
  if (!jobs.length) return 0;
  const added = await mutateJobs((existing) => {
    const ids = new Set(existing.map((j) => j.id));
    const fresh = jobs.filter((job) => job && job.id && !ids.has(job.id));
    return { jobs: [...fresh, ...existing], added: fresh.length };
  });
  if (added) console.log(`[hosted] stored ${added} job(s)`);
  return added;
}

/** Inserts or replaces jobs by id — an edited Telegram post updates its listing. */
export async function upsertHostedJobs(jobs: Job[]): Promise<number> {
  if (!jobs.length) return 0;
  return mutateJobs((existing) => {
    const incoming = new Map(jobs.filter((j) => j && j.id).map((j) => [j.id, j]));
    const rest = existing.filter((j) => !incoming.has(j.id));
    return { jobs: [...incoming.values(), ...rest], added: incoming.size };
  });
}

/** Removes jobs whose Telegram message was deleted or emptied. */
export async function removeHostedJobs(ids: string[]): Promise<number> {
  if (!ids.length) return 0;
  const wanted = new Set(ids);
  return mutateJobs((existing) => {
    const kept = existing.filter((j) => !wanted.has(j.id));
    return { jobs: kept, removed: existing.length - kept.length };
  });
}

export type LockHolder = { runId: string; expiresAt: number };

const LOCK_DIR = path.join(DATA_DIR, "locks");

function localLockFile(key: string): string {
  return path.join(LOCK_DIR, `${key.replace(/[^A-Za-z0-9_-]/g, "_")}.lock`);
}

/**
 * Prevents overlapping runs.
 *
 * On Blobs the create-if-absent write is atomic, so two scheduled invocations
 * cannot both take the lock. Locally the equivalent is an exclusive file create
 * (`wx`), which is atomic on the filesystem — a read-then-write of the KV file
 * would let two concurrent processes both believe they won. An expired lease
 * (a run killed mid-flight) is taken over by the next run.
 */
export async function acquireRunLock(
  key: string,
  holder: LockHolder,
): Promise<{ ok: boolean; heldBy?: unknown }> {
  if (hostedKv().kind === "file") {
    const file = localLockFile(key);
    try {
      if (!fs.existsSync(LOCK_DIR)) fs.mkdirSync(LOCK_DIR, { recursive: true });
    } catch {
      /* read-only host: nothing to lock against */
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        fs.writeFileSync(file, JSON.stringify(holder), { encoding: "utf8", flag: "wx" });
        return { ok: true };
      } catch (err: any) {
        if (err?.code !== "EEXIST") {
          console.warn(`[hosted] could not take lock: ${err?.message || err}`);
          return { ok: true }; // never block work because locking itself failed
        }
        let current: LockHolder | null = null;
        try {
          current = JSON.parse(fs.readFileSync(file, "utf8")) as LockHolder;
        } catch {
          current = null;
        }
        if (current && Number(current.expiresAt) > Date.now()) return { ok: false, heldBy: current };
        try {
          fs.unlinkSync(file);
        } catch {
          /* someone else already removed it */
        }
      }
    }
    return { ok: false, heldBy: null };
  }

  const store = hostedKv();
  const created = await store.set(key, holder, { onlyIfNew: true, timeoutMs: WRITE_TIMEOUT_MS });
  if (created) return { ok: true };

  const current = await store.get<LockHolder>(key, WRITE_TIMEOUT_MS);
  if (current && Number(current.expiresAt) > Date.now()) return { ok: false, heldBy: current };

  // Stale lease from a run that never finished: take it over.
  await store.set(key, holder, { timeoutMs: WRITE_TIMEOUT_MS });
  return { ok: true };
}

export async function releaseRunLock(key: string, runId: string): Promise<void> {
  try {
    if (hostedKv().kind === "file") {
      const file = localLockFile(key);
      const current = JSON.parse(fs.readFileSync(file, "utf8")) as LockHolder;
      if (current?.runId === runId) fs.unlinkSync(file);
      return;
    }
    const store = hostedKv();
    const current = await store.get<LockHolder>(key, WRITE_TIMEOUT_MS);
    if (current?.runId === runId) await store.delete(key, WRITE_TIMEOUT_MS);
  } catch (err) {
    console.warn(`[hosted] could not release lock: ${(err as Error).message}`);
  }
}
