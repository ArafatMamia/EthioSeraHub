import { NextResponse } from "next/server";
import { getJobsRaw, getAllJobsRaw, saveJobs } from "@/lib/store";
import { readHostedJobs, upsertHostedJobs } from "@/lib/hosted-store";
import type { Job } from "@/data/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const id = String(body?.id || "").trim();
  const action = String(body?.action || "").trim();
  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ ok: false, error: "id and action (approve|reject) are required." }, { status: 400 });
  }

  const nextStatus = action === "approve" ? "approved" : "rejected";

  // Update local store
  try {
    const local = getJobsRaw();
    const updated = local.map((j) => (j.id === id ? { ...j, moderationStatus: nextStatus as Job["moderationStatus"] } : j));
    if (updated.some((j) => j.id === id)) saveJobs(updated);
  } catch {
    /* ignore */
  }

  // Update hosted store
  try {
    const hosted = await readHostedJobs();
    const updated = hosted.map((j) => (j.id === id ? { ...j, moderationStatus: nextStatus as Job["moderationStatus"] } : j));
    if (updated.some((j) => j.id === id)) await upsertHostedJobs(updated.filter((j) => j.id === id));
  } catch {
    /* ignore */
  }

  return NextResponse.json({ ok: true });
}