import { NextResponse } from "next/server";
import { syncBotInbox } from "@/lib/telegram/inbox";
import { botConfigured, botMode } from "@/lib/telegram/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Pulls pending updates once (polling mode) and answers private commands.
 * Aggregation also syncs; this endpoint is for a scheduler or a health check.
 */
export async function POST(req: Request) {
  const origin = new URL(req.url).origin;
  await syncBotInbox(origin);
  return NextResponse.json({ ok: true, configured: botConfigured(), mode: botMode() });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    configured: botConfigured(),
    mode: botMode(),
    usage: "POST to pull pending updates and answer /start, /jobs, /news",
  });
}
