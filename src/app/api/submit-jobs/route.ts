import { NextResponse } from "next/server";
import { submitJob, SubmissionError } from "@/lib/telegram/submissions";
import { botEnvPresence } from "@/lib/telegram/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  console.log(
    `[submit] endpoint=/api/submit-jobs env=${JSON.stringify(botEnvPresence())}`,
  );
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  try {
    const result = await submitJob((body || {}) as Record<string, string>);
    return NextResponse.json({ ok: true, ...result });
  } catch (e: any) {
    const status = e instanceof SubmissionError ? e.status : 500;
    console.log(`[submit] failed status=${status} error=${e?.message || "unknown"}`);
    return NextResponse.json({ ok: false, error: e?.message || "Submission failed." }, { status });
  }
}
