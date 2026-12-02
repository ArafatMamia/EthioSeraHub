import { NextResponse } from "next/server";
import { getPreferences, savePreferences } from "@/lib/alerts/preferences";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getPreferences());
}

export async function PUT(req: Request) {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  try {
    const preferences = savePreferences(body);
    return NextResponse.json({ ok: true, preferences });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "save failed" }, { status: 500 });
  }
}
