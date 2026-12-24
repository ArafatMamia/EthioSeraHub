import type { Job } from "@/data/jobs";
import { jobSummary, jobSourceLabel, jobEmployer } from "@/data/jobs";
import { enabledSources } from "@/lib/sources";
import { normalizeJob } from "@/lib/aggregator/normalize";
import { dedupJobs, jobKey } from "@/lib/aggregator/dedup";
import { pruneDeletedByWindow, jobMessageId, type MessageWindow } from "@/lib/aggregator/prune";
import { manualAdapter } from "@/lib/aggregator/adapters/manual";
import { rssAdapter } from "@/lib/aggregator/adapters/rss";
import { telegramAdapter } from "@/lib/aggregator/adapters/telegram";
import { telegramWebAdapter } from "@/lib/aggregator/adapters/telegramweb";
import { telegramGroupAdapter } from "@/lib/aggregator/adapters/telegramgroup";
import type { SourceConfig, SourceFetchResult } from "@/lib/aggregator/types";
import { activeJobs, getJobs } from "@/lib/store";
import { readHostedJobs, writeHostedJobs, acquireRunLock, releaseRunLock, hostedKv, storageKind } from "@/lib/hosted-store";
import { botConfigured, escapeHtml, sendMessage, tgApi } from "@/lib/telegram/api";
import { groupChatId } from "@/lib/telegram/group";
import { submissionExists } from "@/lib/telegram/submissions";

/**
 * Serverless job aggregation.
 *
 * A Netlify scheduled function cannot keep a 60-second loop alive, so each run
 * is a bounded slice: it sweeps as many sources as fit inside its budget,
 * writes what it collected to persistent storage, and stores a cursor so the
 * next run (2 minutes later) continues where this one stopped. Every run is
 * guarded by a lock, so two invocations can never aggregate at once.
 *
 * The feed has to track Telegram, not just application deadlines:
 * - a message missing from a freshly fetched id window was deleted → job removed
 * - a group message the bot can no longer see (deleted) → job removed
 * - a message that comes back with different text was edited → job replaced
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
const DEFAULT_BUDGET_MS = 12000;
const SOURCE_TIMEOUT_MS = 8000;
const SOURCE_ATTEMPTS = 2;
const MAX_PUBLISHED_TRACKED = 5000;
/** Telegram existence checks cost one API call each, so they rotate across runs. */
const MAX_EXISTENCE_PROBES = 5;
/** Posting runs before the source sweep, so source fetching can never starve it.
 * New jobs found in the same run are posted again right after the site is
 * updated, so the group gets them at the same time as the website. Each post
 * phase has its own time box and job cap: a slow Telegram reply must never
 * steal the time the source sweep needs, and new jobs must always get slots. */
const PUBLISH_MAX_PER_RUN = 8;
const PUBLISH_EARLY_MAX = 4;
const PUBLISH_EARLY_MS = 2000;
const PUBLISH_LATE_MAX = 4;
const PUBLISH_LATE_MS = 5000;
const PUBLISH_LATE_DEADLINE_MS = 18000;
/** Time one Telegram send needs, at least; do not start a send without it. */
const MIN_SEND_MS = 900;
const MAX_SEND_ATTEMPTS = 2;
/** Time kept for persisting jobs and state at the end of a run. */
const RUN_WRITE_RESERVE_MS = 1500;
const GROUP_SOURCE_NAME = "EthioSeraHub Submissions";

export type SourceFailure = { count: number; lastError: string; lastAt: string };

export type AggregationState = {
  cursor: number;
  probeCursor: number;
  lastRunAt?: string;
  lastSuccessAt?: string;
  lastDurationMs?: number;
  lastError?: string;
  published: string[];
  publishedKeys: string[];
  /** Set once old site jobs were marked as seen, so they are not re-posted. */
  publishBaselineAt?: string;
  /** Target group for posts; overrides TELEGRAM_GROUP_CHAT_ID when set. */
  publishChat?: string;
  /** Last chat a post was actually sent to (shown by the health view). */
  lastPublishChat?: string;
  failures: Record<string, SourceFailure>;
  stats: { runs: number; failedRuns: number; jobsStored: number; jobsPublished: number };
};

const EMPTY_STATE: AggregationState = {
  cursor: 0,
  probeCursor: 0,
  published: [],
  publishedKeys: [],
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
  refreshed: number;
  probed: number;
  removedDeleted: number;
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
      probeCursor: Number.isFinite(stored.probeCursor) ? Number(stored.probeCursor) : 0,
      lastRunAt: stored.lastRunAt,
      lastSuccessAt: stored.lastSuccessAt,
      lastDurationMs: stored.lastDurationMs,
      lastError: stored.lastError,
      published: Array.isArray(stored.published) ? stored.published : [],
      publishedKeys: Array.isArray(stored.publishedKeys) ? stored.publishedKeys : [],
      publishBaselineAt: stored.publishBaselineAt,
      publishChat: stored.publishChat,
      lastPublishChat: stored.lastPublishChat,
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
  if (configured) return configured;
  const cleanOrigin = (origin || "").trim().replace(/\/+$/, "");
  // Telegram posts must never carry a localhost link: a phone cannot open it.
  if (cleanOrigin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\)|$)/i.test(cleanOrigin)) return cleanOrigin;
  return "https://ethiosera.hulumhub.com.et";
}

/** Newest first; date-only values keep their stored order (already newest first). */
function recency(job: Job): number {
  const parsed = Date.parse(job.published || "");
  return isNaN(parsed) ? 0 : parsed;
}

/** One Telegram post per new job, so the group mirrors the site feed. */
function jobMessage(job: Job, site: string): string {
  const employer = jobEmployer(job);
  const src = jobSourceLabel(job);
  const lines: string[] = [];
  lines.push(`Job Title: ${escapeHtml(job.title)}`, "");
  if (job.employmentType) lines.push(`Job Type: ${escapeHtml(job.employmentType)}`, "");
  if (job.location) lines.push(`Work Location: ${escapeHtml(job.location)}`, "");
  lines.push(`Applicants Needed: Not specified`, "");
  lines.push(`Salary/Compensation: ${escapeHtml(job.salary || "Not specified")}`, "");
  if (job.deadline) lines.push(`Deadline: ${escapeHtml(job.deadline)}`, "");
  const summary = jobSummary(job);
  lines.push("Description:", escapeHtml((summary || job.title).slice(0, 500)));
  lines.push("", "__________________", "");
  if (employer || src) lines.push(escapeHtml(employer || src));
  if (job.verified) lines.push("Verified Company ✅");
  lines.push("", "__________________", "");
  lines.push(`From: ${site}/jobs/${encodeURIComponent(job.id)}`);
  lines.push("", `<a href="${site}/jobs/${encodeURIComponent(job.id)}">View details</a>`);
  return lines.join("\n");
}

/** Jobs that came from posts in the EthioSeraHub group, so their message id can
 * be checked against the group directly. Channel posts are covered by windows. */
function isGroupJob(job: Job): boolean {
  return (
    job.id.startsWith("tg-hosted-") ||
    job.id.startsWith("tg-jobs-submissions-") ||
    job.source === GROUP_SOURCE_NAME
  );
}

/**
 * Removes jobs whose group message no longer exists.
 *
 * Telegram sends no notification when a post is deleted, so the only way to know
 * is to ask: editing a message that is gone fails with "message not found".
 * Checks are capped and rotate, so every recent group job is revisited over a
 * few runs without spending the whole budget on API calls.
 */
async function probeDeletedGroupJobs(
  jobs: Job[],
  cursor: number,
  remainingMs: number,
): Promise<{ jobs: Job[]; removed: number; checked: number; cursor: number }> {
  const candidates = jobs
    .filter((j) => isGroupJob(j) && jobMessageId(j.id) != null)
    .sort((a, b) => Date.parse(b.published || "") - Date.parse(a.published || ""));
  if (!candidates.length || !botConfigured() || !groupChatId()) {
    return { jobs, removed: 0, checked: 0, cursor };
  }

  const start = cursor % candidates.length;
  const batch: Job[] = [];
  const limit = Math.min(MAX_EXISTENCE_PROBES, Math.max(0, Math.floor(remainingMs / 400)));
  for (let i = 0; i < candidates.length && batch.length < limit; i++) {
    batch.push(candidates[(start + i) % candidates.length]);
  }
  if (!batch.length) return { jobs, removed: 0, checked: 0, cursor };

  const gone = new Set<string>();
  for (const job of batch) {
    const mid = jobMessageId(job.id);
    if (mid == null) continue;
    try {
      const exists = await submissionExists(mid);
      if (!exists) gone.add(job.id);
    } catch {
      /* a probe failure must never remove a listing */
    }
  }

  return {
    jobs: gone.size ? jobs.filter((j) => !gone.has(j.id)) : jobs,
    removed: gone.size,
    checked: batch.length,
    cursor: (start + batch.length) % candidates.length,
  };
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
    refreshed: 0,
    probed: 0,
    removedDeleted: 0,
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
    const hosted = await readHostedJobs(5000);
    const snapshot = getJobs();
    const existingIds = new Set([...hosted, ...snapshot].map((j) => j.id));

    const published = new Set(state.published);
    const publishedKeys = new Set(state.publishedKeys);
    let stateDirty = false;

    const site = base(options.origin);
    let chat = (state.publishChat || groupChatId()).trim();
    // Never post to Telegram from a local dev run: those jobs live in the local
    // .data store and their links would 404 on the public site. Only the
    // deployed site (origin is not localhost) publishes, unless overridden.
    const localRun = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(options.origin || "");
    const allowLocalPublish = process.env.CRON_ALLOW_LOCAL_PUBLISH === "1";
    // CRON_NO_PUBLISH=1 keeps the pipeline working while nothing is posted to
    // the group — useful when testing the feed, or pausing outbound messages.
    const publishingDisabled = process.env.CRON_NO_PUBLISH === "1" || (localRun && !allowLocalPublish);

    // One-time baseline: mark the jobs the site already shows as seen. The old
    // feed is not flushed into the group, and old posts whose ids changed are
    // not sent again. Every job found after this is posted normally.
    let seededBaseline = false;
    if (!state.publishBaselineAt) {
      for (const job of activeJobs([...hosted, ...snapshot])) {
        published.add(job.id);
        publishedKeys.add(jobKey(job));
      }
      state.publishBaselineAt = new Date().toISOString();
      seededBaseline = true;
      stateDirty = true;
    }

    const publishPending = async (pool: Job[], untilMs: number, maxAdd: number): Promise<void> => {
      if (!pool.length || result.published >= PUBLISH_MAX_PER_RUN) return;
      if (!botConfigured() || !chat) {
        result.publishError = !botConfigured() ? "TELEGRAM_BOT_TOKEN not set" : "TELEGRAM_GROUP_CHAT_ID not set";
        return;
      }
      const cap = Math.min(PUBLISH_MAX_PER_RUN, result.published + Math.max(0, maxAdd));
      state.lastPublishChat = chat;
      stateDirty = true;
      for (const job of pool) {
        if (result.published >= cap) break;
        if (Date.now() + MIN_SEND_MS > untilMs) break;
        const key = jobKey(job);
        let stop = false;
        let migrated = false;
        for (let attempt = 0; attempt < MAX_SEND_ATTEMPTS; attempt++) {
          if (Date.now() + MIN_SEND_MS > untilMs) {
            stop = true;
            break;
          }
          try {
            await sendMessage(chat, jobMessage(job, site));
            published.add(job.id);
            publishedKeys.add(key);
            result.published++;
            stateDirty = true;
            break;
          } catch (err) {
            const msg = (err as Error).message || "";
            // The group was upgraded to a supergroup: Telegram gives the new
            // id, and every later post must use it.
            const mig = msg.match(/migrate_to_chat_id:(-?\d+)/);
            if (mig && !migrated) {
              migrated = true;
              chat = mig[1];
              state.publishChat = chat;
              state.lastPublishChat = chat;
              stateDirty = true;
              console.warn(`[cron] group migrated, now posting to ${chat}`);
              attempt--;
              continue;
            }
            const retry = msg.match(/retry after (\d+)/i);
            const waitMs = retry ? (Number(retry[1]) + 1) * 1000 : 0;
            // Only wait when the time box can still take the send afterwards;
            // otherwise leave this job for the next run.
            if (retry && attempt + 1 < MAX_SEND_ATTEMPTS && Date.now() + waitMs + MIN_SEND_MS <= untilMs) {
              await sleep(waitMs);
              continue;
            }
            if (retry) {
              console.warn(`[cron] telegram rate limited, leaving ${job.id} for the next run`);
            } else {
              result.publishError = msg;
              console.warn(`[cron] could not publish ${job.id}: ${msg}`);
            }
            stop = true;
            break;
          }
        }
        if (stop) break;
      }
    };

    const earlyCandidates = activeJobs(hosted)
      .filter((j) => !isGroupJob(j) && !published.has(j.id) && !publishedKeys.has(jobKey(j)))
      .sort((a, b) => recency(b) - recency(a));

    if (dryRun) {
      result.published = seededBaseline ? 0 : Math.min(earlyCandidates.length, PUBLISH_EARLY_MAX);
    } else if (!seededBaseline) {
      if (publishingDisabled) {
        if (earlyCandidates.length) result.publishError = "publishing disabled (CRON_NO_PUBLISH=1)";
      } else {
        await publishPending(earlyCandidates, startedAt + PUBLISH_EARLY_MS, PUBLISH_EARLY_MAX);
      }
    }

    // Save what was posted before the rest of the run: a run cut short later
    // must not lose the record and post the same jobs again next time.
    if (!dryRun && stateDirty) {
      state.published = [...published].slice(-MAX_PUBLISHED_TRACKED);
      state.publishedKeys = [...publishedKeys].slice(-MAX_PUBLISHED_TRACKED);
      try {
        await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
      } catch (err) {
        console.warn(`[cron] could not save publish state early: ${(err as Error).message}`);
      }
    }

    const sources = enabledSources("jobs").filter((s) => ADAPTERS[s.kind]);
    const startIndex = sources.length ? state.cursor % sources.length : 0;
    const fetched: Job[] = [];
    const windows = new Map<string, { name: string; win: MessageWindow }>();

    const sweepDeadlineMs = budgetMs - RUN_WRITE_RESERVE_MS;
    for (let step = 0; step < sources.length; step++) {
      if (Date.now() - startedAt > sweepDeadlineMs) {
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
        const remaining = sweepDeadlineMs - (Date.now() - startedAt);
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
        if (lastError === "run budget exhausted") {
          // Not a source error: the slice ended. Leave the cursor on this
          // source so the next run starts from it.
          result.deadlineHit = true;
          result.sources.attempted--;
          break;
        }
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
      if (res.window && res.window.ids.length) windows.set(src.id, { name: src.name, win: res.window });
      for (const raw of res.jobs || []) fetched.push(normalizeJob(raw, src));
      if (fetched.length > 1200) break; // a runaway source must not fill memory
    }

    result.collected = fetched.length;
    result.cursor = sources.length ? (startIndex + result.sources.attempted) % sources.length : 0;

    // An edited post comes back with the same id and new text: take the fresh
    // copy so the site reflects the edit instead of the original wording.
    const fetchedById = new Map(fetched.map((j) => [j.id, j]));
    const hostedIds = new Set(hosted.map((j) => j.id));
    const refreshed = hosted.map((job) => {
      const fresh = fetchedById.get(job.id);
      if (!fresh) return job;
      const changed =
        fresh.title !== job.title ||
        fresh.description !== job.description ||
        fresh.deadline !== job.deadline ||
        fresh.location !== job.location ||
        fresh.organization !== job.organization ||
        fresh.salary !== job.salary;
      if (!changed) return job;
      result.refreshed++;
      return fresh;
    });

    let merged = dedupJobs([...refreshed, ...fetched.filter((j) => !hostedIds.has(j.id))]);

    // Deleted channel posts: absent from the window that was just fetched.
    const pruned = pruneDeletedByWindow(merged, windows);
    merged = pruned.jobs;
    result.removedDeleted += pruned.removed;

    // Deleted group posts: Telegram has no delete event, so ask the API.
    const probeBudget = sweepDeadlineMs - (Date.now() - startedAt);
    if (probeBudget > 500) {
      const probe = await probeDeletedGroupJobs(merged, state.probeCursor, probeBudget);
      merged = probe.jobs;
      result.probed = probe.checked;
      result.removedDeleted += probe.removed;
      state.probeCursor = probe.cursor;
    }

    const live = activeJobs(merged);
    result.expired = merged.length - live.length;
    result.duplicate = fetched.length - fetched.filter((j) => !existingIds.has(j.id)).length;

    // Newly fetched jobs go to the front of the stored list: the store is
    // capped, and old listings must never push a brand-new job out of it.
    const freshIds = new Set(fetched.filter((j) => !hostedIds.has(j.id)).map((j) => j.id));
    const liveForStore = [
      ...live.filter((j) => freshIds.has(j.id)),
      ...live.filter((j) => !freshIds.has(j.id)),
    ];
    if (!dryRun) {
      result.stored = await writeHostedJobs(liveForStore);
    } else {
      result.stored = live.length;
    }

    // The site is updated now. Post what is still unseen from this run right
    // away, so Telegram and the website get the new jobs together.
    const lateCandidates = activeJobs(liveForStore)
      .filter((j) => !isGroupJob(j) && !published.has(j.id) && !publishedKeys.has(jobKey(j)))
      .sort((a, b) => recency(b) - recency(a));

    if (dryRun) {
      const slots = Math.max(0, PUBLISH_MAX_PER_RUN - result.published);
      result.published += Math.min(lateCandidates.length, Math.min(PUBLISH_LATE_MAX, slots));
    } else if (!publishingDisabled && lateCandidates.length) {
      const lateUntil = Math.min(Date.now() + PUBLISH_LATE_MS, startedAt + PUBLISH_LATE_DEADLINE_MS);
      if (Date.now() + MIN_SEND_MS <= lateUntil) await publishPending(lateCandidates, lateUntil, PUBLISH_LATE_MAX);
    }

    state.cursor = result.cursor;
    state.lastRunAt = new Date().toISOString();
    state.lastSuccessAt = state.lastRunAt;
    state.lastDurationMs = Date.now() - startedAt;
    state.lastError = undefined;
    state.published = [...published].slice(-MAX_PUBLISHED_TRACKED);
    state.publishedKeys = [...publishedKeys].slice(-MAX_PUBLISHED_TRACKED);
    state.stats.runs += 1;
    state.stats.jobsStored += dryRun ? 0 : result.stored;
    state.stats.jobsPublished += dryRun ? 0 : result.published;
    if (!dryRun) {
      await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
    }

    result.durationMs = Date.now() - startedAt;
    console.log(
      `[cron] run ${runId}${result.dryRun ? " (dry)" : ""} sources=${result.sources.ok}/${result.sources.attempted} ` +
        `new=${result.collected} refreshed=${result.refreshed} deleted=${result.removedDeleted} ` +
        `stored=${result.stored} published=${result.published} ${result.durationMs}ms`,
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

/** Points posts at a group, after checking the bot can see it. */
export async function setPublishChat(
  chatId: string,
): Promise<{ ok: boolean; chat?: { id: number; title?: string; type?: string }; error?: string }> {
  const id = (chatId || "").trim();
  if (!/^(-?\d+|@[A-Za-z0-9_]{4,})$/.test(id)) return { ok: false, error: "invalid chat id" };
  try {
    const info = await tgApi<any>("getChat", { chat_id: id });
    const state = await readState();
    state.publishChat = id;
    state.lastPublishChat = id;
    await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
    return { ok: true, chat: { id: info.id, title: info.title, type: info.type } };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

/** Drops the newest `dropCount` seen entries so those jobs are posted again.
 * Used once after fixing the target group, for jobs that went elsewhere. */
export async function resetRecentPublished(
  dropCount: number,
): Promise<{ ok: boolean; removed: number; keysLeft: number }> {
  const state = await readState();
  const drop = Math.min(Math.max(0, Math.floor(dropCount)), state.published.length, state.publishedKeys.length);
  state.published = state.published.slice(0, state.published.length - drop);
  state.publishedKeys = state.publishedKeys.slice(0, state.publishedKeys.length - drop);
  await hostedKv().set(STATE_KEY, state, { timeoutMs: 5000 });
  return { ok: true, removed: drop, keysLeft: state.publishedKeys.length };
}
