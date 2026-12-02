import { NextResponse } from "next/server";
import { broadcastLatest } from "@/lib/telegram/notify";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Pushes listings that have not been sent yet to subscribers.
 * POST with header `x-broadcast-secret: <TELEGRAM_BROADCAST_SECRET>`.
 * Point a scheduler (cron) at this after aggregation.
 */
export async function POST(req: Request) {
  const secret = (process.env.TELEGRAM_BROADCAST_SECRET || "").trim();
  if (!secret) {
    return NextResponse.json({ ok: false, error: "TELEGRAM_BROADCAST_SECRET not set" }, { status: 503 });
  }
  if (req.headers.get("x-broadcast-secret") !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const origin = new URL(req.url).origin;
  const result = await broadcastLatest(origin);
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    usage: "POST with x-broadcast-secret header to send new listings to subscribers",
  });
}
