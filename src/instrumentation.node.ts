/**
 * Keeps the Telegram bot responsive in polling mode.
 *
 * With a webhook, Telegram pushes updates to /api/telegram/webhook. On a host
 * with no public URL (local development, or a server without a domain yet) the
 * bot has to pull, so run a light interval here instead of waiting for the next
 * aggregation to happen.
 */
export {};

const POLL_INTERVAL_MS = 20000;
const AGGREGATE_JOBS_MS = 60 * 1000;
const AGGREGATE_NEWS_MS = 60 * 1000;

/** A serverless function is frozen or killed after a response, so a 60-second
 * aggregation loop there does not work: it either runs during a request and
 * times it out, or is cut off mid-run. Polling and aggregation stay a
 * long-lived-server feature. */
function serverless(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT ||
      process.env.BACKGROUND_JOBS === "off",
  );
}

if (process.env.NEXT_PHASE !== "phase-production-build" && !serverless()) {
  start().catch((err) => {
    console.warn(`[background] disabled: ${(err as Error).message}`);
  });
}

async function start() {
  const { botConfigured, botMode } = await import("./lib/telegram/api");
  if (!botConfigured() || botMode() === "webhook") return;

  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "").trim() || undefined;
  console.log(`[telegram] polling for bot updates every ${POLL_INTERVAL_MS / 1000}s`);

  const timer = setInterval(async () => {
    try {
      const { syncBotInbox } = await import("./lib/telegram/inbox");
      await syncBotInbox(origin);
    } catch {
      // Network hiccups are expected; the next tick retries.
    }
  }, POLL_INTERVAL_MS);
  // Do not hold the process open on its own.
  if (typeof timer.unref === "function") timer.unref();

  // Keep the feed fresh without waiting for a manual "Run aggregation".
  const aggregate = async (pillar: "jobs" | "news") => {
    try {
      const { runAggregation } = await import("./lib/aggregator");
      await runAggregation(pillar, origin);
    } catch {
      // A source outage must not stop later runs.
    }
  };

  const first = setTimeout(() => {
    void aggregate("jobs");
    void aggregate("news");
  }, 10000);
  if (typeof first.unref === "function") first.unref();

  const jobsTimer = setInterval(() => void aggregate("jobs"), AGGREGATE_JOBS_MS);
  const newsTimer = setInterval(() => void aggregate("news"), AGGREGATE_NEWS_MS);
  if (typeof jobsTimer.unref === "function") jobsTimer.unref();
  if (typeof newsTimer.unref === "function") newsTimer.unref();
}
