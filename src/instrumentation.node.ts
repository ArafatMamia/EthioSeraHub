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

if (process.env.NEXT_PHASE !== "phase-production-build") {
  void start();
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
}
