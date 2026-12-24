import { NextResponse } from "next/server";
import { runHostedAggregation, aggregationState, setPublishChat, resetRecentPublished } from "@/lib/hosted-cron";
import { botConfigured, botMode, registerWebhook } from "@/lib/telegram/api";
import { storageKind } from "@/lib/hosted-store";
import { isServerless } from "@/lib/runtime";

/**
 * Entry point for the Netlify scheduled function (and for manual runs).
 *
 * The work is deliberately bounded: it sweeps as many job sources as fit in the
 * budget, stores what it collected, and leaves a cursor for the next run. It
 * never waits on a permanently running process.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function secret(): string {
  return (process.env.CRON_SECRET || process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
}

function authorized(req: Request): boolean {
  const expected = secret();
  if (!expected) return true; // unset secret: runs are allowed (no data is exposed)
  const url = new URL(req.url);
  const provided = req.headers.get("x-cron-secret") || url.searchParams.get("secret") || "";
  return provided === expected;
}

export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);

  if (url.searchParams.get("setup") === "webhook") {
    if (!botConfigured()) {
      return NextResponse.json({ ok: false, error: "TELEGRAM_BOT_TOKEN not set" }, { status: 400 });
    }
    try {
      const registered = await registerWebhook(url.origin, process.env.TELEGRAM_WEBHOOK_SECRET || undefined);
      console.log(`[cron] webhook registered for ${registered}`);
      return NextResponse.json({ ok: true, mode: botMode(), webhookUrl: registered });
    } catch (err: any) {
      return NextResponse.json({ ok: false, error: err?.message || "setWebhook failed" }, { status: 502 });
    }
  }

  const setGroup = url.searchParams.get("setgroup");
  if (setGroup) {
    const r = await setPublishChat(setGroup);
    return NextResponse.json(r, { status: r.ok ? 200 : 400 });
  }
  const dropRecent = url.searchParams.get("droprecent");
  if (dropRecent) {
    const r = await resetRecentPublished(Number(dropRecent));
    return NextResponse.json(r, { status: r.ok ? 200 : 400 });
  }

  const dryRun = url.searchParams.get("dry") === "1";
  const budgetMs = Number(url.searchParams.get("budget") || process.env.CRON_BUDGET_MS || 0) || undefined;

  try {
    const result = await runHostedAggregation({ origin: url.origin, dryRun, budgetMs });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (err: any) {
    console.error(`[cron] unhandled: ${err?.message || String(err)}`);
    return NextResponse.json({ ok: false, error: err?.message || "aggregation failed" }, { status: 500 });
  }
}

/** GET doubles as a health view; `?run=1` starts a run, `?setup=webhook` points
 * Telegram at this deployment. */
export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  if (url.searchParams.get("run") === "1" || url.searchParams.get("setup") === "webhook") {
    return POST(req);
  }
  return NextResponse.json({
    endpoint: "/api/cron/aggregate",
    runtime: isServerless() ? "serverless" : "node",
    storage: storageKind(),
    botMode: botMode(),
    botConfigured: botConfigured(),
    budgetMs: Number(process.env.CRON_BUDGET_MS || 12000),
    secretProtected: Boolean(secret()),
    state: await aggregationState(),
  });
}
