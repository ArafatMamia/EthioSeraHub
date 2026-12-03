import type { Job } from "@/data/jobs";

/**
 * Netlify Functions have a read-only filesystem, so the `.data/` store cannot
 * hold submissions or Telegram posts there. Netlify Blobs is the platform's
 * durable key/value store and needs no extra credentials, so the hosted
 * deployment keeps its live additions there and merges them on read.
 *
 * Off Netlify this module is inert: getJobs()/getAllJobs() return the file
 * store exactly as before.
 *
 * Every Blobs call here is bounded. These reads happen inside a page render on
 * Netlify, and an unbounded one takes the whole function down with it (the
 * request never finishes and Netlify answers "This function has crashed"), so a
 * slow or misconfigured store degrades to the committed snapshot instead.
 */

const STORE_NAME = "ethioserahub";
const JOBS_KEY = "telegram-jobs";
const MAX_JOBS = 500;
const TIMEOUT_MS = 1500;
/** After one failure, stop paying the timeout on every render for a while. */
const COOLDOWN_MS = 60_000;

let disabledUntil = 0;

export function hostedStorage(): boolean {
  const hasContext = Boolean(
    process.env.NETLIFY_BLOBS_CONTEXT || process.env.SITE_ID || process.env.NETLIFY_SITE_ID,
  );
  return hasContext && Date.now() >= disabledUntil;
}

/** Give up on Blobs for a minute; the snapshot keeps the site serving. */
function coolDown(reason: string) {
  disabledUntil = Date.now() + COOLDOWN_MS;
  console.warn(`[hosted] blobs paused for ${COOLDOWN_MS / 1000}s: ${reason}`);
}

function bounded<T>(work: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

async function blobStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export async function readHostedJobs(): Promise<Job[]> {
  if (!hostedStorage()) return [];
  try {
    const store = await bounded(blobStore(), "blobs connect");
    const data: unknown = await bounded(store.get(JOBS_KEY, { type: "json" }), "blobs read");
    return Array.isArray(data) ? (data as Job[]) : [];
  } catch (err) {
    coolDown((err as Error).message);
    return [];
  }
}

export async function appendHostedJobs(jobs: Job[]): Promise<void> {
  if (!hostedStorage() || jobs.length === 0) return;
  try {
    const store = await bounded(blobStore(), "blobs connect");
    const existing = await readHostedJobs();
    const ids = new Set(existing.map((j) => j.id));
    const fresh = jobs.filter((job) => job && job.id && !ids.has(job.id));
    if (!fresh.length) return;
    await bounded(store.setJSON(JOBS_KEY, [...fresh, ...existing].slice(0, MAX_JOBS)), "blobs write");
    console.log(`[hosted] stored ${fresh.length} job(s), ${existing.length + fresh.length} total`);
  } catch (err) {
    coolDown((err as Error).message);
  }
}
