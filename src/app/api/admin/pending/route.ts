import { NextResponse } from "next/server";
import { getAllJobsRaw } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const jobs = await getAllJobsRaw();
  const pending = jobs.filter((j) => j.moderationStatus === "pending");
  return NextResponse.json({ jobs: pending });
}