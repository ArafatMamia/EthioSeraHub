/**
 * Scheduled job aggregation for the Netlify deployment.
 *
 * Netlify does not keep a Node process alive, so nothing here loops: every five
 * minutes this function calls the app's own `/api/cron/aggregate` endpoint,
 * which does one bounded slice of work (fetch sources, dedupe, store, publish)
 * and returns. The endpoint holds the run lock, so a slow run and the next tick
 * can never overlap.
 *
 * The endpoint is called over HTTP rather than imported so the pipeline stays a
 * single implementation that the site, manual runs and this schedule all share.
 */

const REQUEST_TIMEOUT_MS = 25_000;

function siteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    ""
  ).replace(/\/+$/, "");
}

export default async (): Promise<void> => {
  const base = siteUrl();
  if (!base) {
    console.error("[cron] no site URL (URL / DEPLOY_PRIME_URL / NEXT_PUBLIC_SITE_URL)");
    return;
  }

  const secret = (process.env.CRON_SECRET || process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  const started = Date.now();

  try {
    const res = await fetch(`${base}/api/cron/aggregate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cron-secret": secret,
      },
      body: JSON.stringify({ trigger: "schedule" }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const body = await res.text();
    if (!res.ok) {
      console.error(`[cron] aggregation ${res.status} in ${Date.now() - started}ms: ${body.slice(0, 500)}`);
      return;
    }
    console.log(`[cron] aggregation ${res.status} in ${Date.now() - started}ms: ${body.slice(0, 500)}`);
  } catch (err) {
    console.error(`[cron] aggregation call failed after ${Date.now() - started}ms: ${(err as Error).message}`);
  }
};

// Every five minutes. Netlify reads this at deploy time.
export const config = { schedule: "*/5 * * * *" };
