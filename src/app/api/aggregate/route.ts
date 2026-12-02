import { NextResponse } from "next/server";
import { runAggregation } from "@/lib/aggregator";

export async function POST(req: Request) {
  let pillar: "jobs" | "news" | undefined;
  try {
    const body = await req.json();
    pillar = body?.pillar;
  } catch {}
  const result = await runAggregation(pillar, new URL(req.url).origin);
  return NextResponse.json(result);
}

export async function GET(req: Request) {
  const result = await runAggregation(undefined, new URL(req.url).origin);
  return NextResponse.json(result);
}