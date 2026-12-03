import type { Job } from "@/data/jobs";
import { enabledSources } from "@/lib/sources";
import { normalizeJob } from "@/lib/aggregator/normalize";
import { dedupJobs } from "@/lib/aggregator/dedup";
import { manualAdapter } from "@/lib/aggregator/adapters/manual";
import { rssAdapter } from "@/lib/aggregator/adapters/rss";
import { telegramAdapter } from "@/lib/aggregator/adapters/telegram";
import { telegramWebAdapter } from "@/lib/aggregator/adapters/telegramweb";
import { telegramGroupAdapter } from "@/lib/aggregator/adapters/telegramgroup";
import type { SourceConfig, SourceFetchResult } from "@/lib/aggregator/types";
import { activeJobs, getJobs } from "@/lib/store";
import { readHostedJobs, writeHostedJobs, acquireRunLock, releaseRunLock, hostedKv, storageKind } from "@/lib/hosted-store";
import { botConfigured, escapeHtml, sendMessage } from "@/lib/telegram/api";
import { groupChatId } from "@/lib/telegram/group";

/**
 * Serverless job aggregation.
 *
 * A Netlify scheduled function cannot keep a 60-second loop alive, so each run
 * is a bounded slice: it sweeps as many sources as fit inside its budget,
 * writes what it collected to persistent storage, and stores a cursor so the
 * next run (5 minutes later) continues where this one stopped. Every run is
 * guarded by a lock, so two invocations can never aggregate at once.
 */

const ADAPTERS: Record<string, { fetch(source: SourceConfig): Promise<SourceFetchResult> }> = {
  manual: manualAdapter,
  rss: rssAdapter,
  telegram: telegramAdapter,
  "telegram-web": telegramWebAdapter,
  "telegram-group": telegramGroupAdapter,
};

const LOCK_KEY = "aggregation-lock";
const STATE_KEY = "aggregation-state";
const LOCK_TTL_MS = 4 * 60 * 1000;
const DEFAULT_BUDGET_MS = 7000;
const SOURCE_TIMEOUT_MS = 8000;
const SOURCE_ATTEMPTS = 2;
const MAX_PUBLISH_PER_RUN = 5;
const MAX_PUBLISHED_TRACKED = 1500;

export type SourceFailure = { count: number; lastError: string; lastAt: string };

export type AggregationState = {
  cursor: number;
  lastRunAt?: string;
  lastSuccessAt?: string;
  lastDurationMs?: number;
  lastError?: string;
  published: string[];
  failures: Record<string, SourceFailure>;
  stats: { runs: number; failedRuns: number; jobsStored: number; jobsPublished: number };
};

const EMPTY_STATE: AggregationState = {
  cursor: 0,
  published: [],
  failures: {},
  stats: { runs: 0, failedRuns: 0, jobsStored: 0, jobsPublished: 0 },
};

export type AggregationRun = {
  ok: boolean;
  skipped?: "locked";
  runId: string;
  storage: "blobs" | "file";
  dryRun: boolean;
  durationMs: number;
  sources: { attempted: number; ok: number; failed: number };
  collected: number;
  duplicate: number;
  expired: number;
  stored: number;
  published: number;
  publishError?: string;
  cursor: number;
  deadlineHit: boolean;
  errors: { source: string; error: string; attempts: number }[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

async function readState(): Promise<AggregationState> {
  try {
    const stored = await hostedKv().get<Partial<AggregationState>>(STATE_KEY, 5000);
    if (!stored || typeof stored !== "object") return { ...EMPTY_STATE };
    return {
      cursor: Number.isFinite(stored.cursor) ? Number(stored.cursor) : 0,
      lastRunAt: stored.lastRunAt,
      lastSuccessAt: stored.lastSuccessAt,
      lastDurationMs: stored.lastDurationMs,
      lastError: stored.lastError,
      published: Array.isArray(stored.published) ? stored.published : [],
      failures: stored.failures && typeof stored.failures === "object" ? stored.failures : {},
      stats: { ...EMPTY_STATE.stats, ...(stored.stats || {}) },
    };
  } catch (err) {
    console.warn(`[cron] could not read state: ${(err as Error).message}`);
    return { ...EMPTY_STATE };
  }
}

function base(origin?: string): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  return configured || (origin || "").trim().replace(/\/+$/, "") || "https://ethioserahub.com";
}

/** One Telegram post per new job, so the group mirrors the site feed. */
function jobMessage(job: Job, site: string): string {
  const lines = [`💼 <b>${escapeHtml(job.title)}</b>`];
  const meta = [job.organization, job.location].filter(Boolean).join(" · ");
  if (meta) lines.push(escapeHtml(meta));
  if (job.salary) lines.push(`💰 ${escapeHtml(job.salary)}`);
  if (job.deadline) lines.push(`🗓 Apply before ${escapeHtml(job.deadline)}`);
  lines.push(`<a href="${site}/jobs/${encodeURIComponent(job.id)}">View details</a>`);
  return lines.join("\n");
}

export async function runHostedAggregation(options: {
  origin?: string;
  dryRun?: boolean;
  budgetMs?: number;
} = {}): Promise<AggregationRun> {
  const dryRun = Boolean(options.dryRun);
  const budgetMs = Math.max(1000, options.budgetMs ?? Number(process.env.CRON_BUDGET_MS || DEFAULT_BUDGET_MS));
  const startedAt = Date.now();
  const runId = `${startedAt.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  const result: AggregationRun = {
    ok: true,
    runId,
    storage: storageKind(),
    dryRun,
    durationMs: 0,
    sources: { attempted: 0, ok: 0, failed: 0 },
    collected: 0,
    duplicate: 0,
    expired: 0,
    stored: 0,
    published: 0,
    cursor: 0,
    deadlineHit: false,
    errors: [],
  };

  const lock = await acquireRunLock(LOCK_KEY, { runId, expiresAt: startedAt + LOCK_TTL_MS });
  if (!lock.ok) {
    console.log(`[cron] run ${runId} skipped: another run holds the lock`);
    return { ...result, skipped: "locked", durationMs: Date.now() - startedAt };
  }

  try {
    const state = await readState();
    const existing = [...(await readHostedJobs(5000)), ...getJobs()];
    const existingIds = new Set(existing.map((j) => j.id));
    const hosted = await readHostedJobs(5000);

    const sources = enabledSources("jobs").filter((s) => ADAPTERS[s.kind]);
    const startIndex = sources.length ? state.cursor % sources.length : 0;
    const fetched: Job[] = [];

    for (let step = 0; step < sources.length; step++) {
      if (Date.now() - startedAt > budgetMs) {
        result.deadlineHit = true;
        break;
      }
      const src = sources[(startIndex + step) % sources.length];
      result.sources.attempted++;

      let lastError = "";
      let attempts = 0;
      let res: SourceFetchResult | null = null;
      for (let attempt = 1; attempt <= SOURCE_ATTEMPTS; attempt++) {
        attempts = attempt;
        const remaining = budgetMs - (Date.now() - startedAt);
        if (remaining < 400) {
          lastError = "run budget exhausted";
          break;
        }
        try {
          res = await withTimeout(
            ADAPTERS[src.kind].fetch(src),
            Math.min(SOURCE_TIMEOUT_MS, remaining),
            `${src.id} fetch`,
          );
          break;
        } catch (err) {
          lastError = (err as Error).message || String(err);
          if (attempt < SOURCE_ATTEMPTS) await sleep(250);
        }
      }

      if (!res) {
        result.sources.failed++;
        result.errors.push({ source: src.id, error: lastError, attempts });
        const previous = state.failures[src.id];
        state.failures[src.id] = {
          count: (previous?.count || 0) + 1,
          lastError,
          lastAt: new Date().toISOString(),
        };
        console.warn(`[cron] source ${src.id} failed after ${attempts} attempt(s): ${lastError}`);
        continue;
      }

      delete state.failures[src.id];
      result.sources.ok++;
      for (const raw of res.jobs || []) {
        fetched.push(normalizeJob(raw, src));
      }
      if (fetched.length > 1200) break; // a runaway source must not fill memory
    }

    result.collected = fetched.length;
    result.cursor = sources.length ? (startIndex + result.sources.attempted) % sources.length : 0;

    // Existing hosted entries first: a stored submission or an earlier copy of
    // the same vacancy keeps priority, and every listing is normalized the same
    // way, so the dedupe key matches across runs.
    const merged = dedupJobs([...hosted, ...fetched]);
    const live = activeJobs(merged);
    result.duplicate = fetched.length - merged.filter((j) => !existingIds.has(j.id)).length;
    result.expired = merged.length - live.length;

    if (!dryRun) {
      result.stored = await writeHostedJobs(live);
    } else {
      result.stored = live.length;
    }

    // Publish only jobs the group has never seen, and only after they are stored.
    const published = new Set(state.published);
    const candidates = merged
      .filter((j) => !existingIds.has(j.id) && !published.has(j.id))
      .slice(0, MAX_PUBLISH_PER_RUN);

    const chat = groupChatId();
    if (candidates.length && !dryRun) {
      if (!botConfigured() || !chat) {
        result.publishError = !botConfigured() ? "TELEGRAM_BOT_TOKEN not set" : "TELEGRAM_GROUP_CHAT_ID not set";
      } else {
        const site = base(options.origin);
        for (const job of candidates) {
          try {
            await sendMessage(chat, jobMessage(job, site));
            published.add(job.id);
            result.published++;
          } catch (err) {
            result.publishError = (err as Error).message;
            console.warn(`[cron] could not publish ${job.id}: ${(err as Error).message}`);
            break;
          }
        }
      }
    } else if (candidates.length) {
      result.published = candidates.length; // dry run: report, send nothing
    }

    state.cursor = result.cursor;
    state.lastRunAt = new Date().toISOString();
    state.lastSuccessAt = state.lastRunAt;
    state.lastDurationMs = Date.now() - startedAt;
    state.lastError = undefined;
    state.published = [...published].slice(-MAX_PUBLISHED_TRACKED);
    state.stats.runs += 1;
    state.stats.jobsStored += dryRun ? 0 : result.stored;
    state.stats.jobsPublished += dryRun ? 0 : result.published;
    if (!dryRun) {
      await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
    }

    result.durationMs = Date.now() - startedAt;
    console.log(
      `[cron] run ${runId} ${result.dryRun ? "(dry) " : ""}sources=${result.sources.ok}/${result.sources.attempted} ` +
        `new=${result.collected} stored=${result.stored} published=${result.published} ${result.durationMs}ms`,
    );
    return result;
  } catch (err: any) {
    result.ok = false;
    result.durationMs = Date.now() - startedAt;
    const message = err?.message || String(err);
    result.errors.push({ source: "run", error: message, attempts: 1 });
    console.error(`[cron] run ${runId} failed after ${result.durationMs}ms: ${message}`);
    try {
      const state = await readState();
      state.lastError = message;
      state.stats.failedRuns += 1;
      await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
    } catch {
      /* state is best-effort */
    }
    return result;
  } finally {
    await releaseRunLock(LOCK_KEY, runId);
  }
}

export async function aggregationState(): Promise<AggregationState> {
  return readState();
}
