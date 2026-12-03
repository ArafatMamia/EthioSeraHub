import { NextResponse } from "next/server";
import { getAllJobs } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const region = searchParams.get("region") || "";
  const type = searchParams.get("type") || "";
  const arrangement = searchParams.get("arrangement") || "";
  let jobs = await getAllJobs();
  if (q) {
    const lq = q.toLowerCase();
    jobs = jobs.filter((j) => `${j.title} ${j.organization} ${j.skills.join(" ")} ${j.location}`.toLowerCase().includes(lq));
  }
  if (category) jobs = jobs.filter((j) => j.category === category);
  if (region) jobs = jobs.filter((j) => j.region === region);
  if (type) jobs = jobs.filter((j) => j.employmentType === type);
  if (arrangement) jobs = jobs.filter((j) => j.arrangement === arrangement);
  return NextResponse.json({ jobs, total: jobs.length });
}