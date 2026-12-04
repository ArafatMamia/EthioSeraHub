import { NextResponse } from "next/server";
import { getAllTenders } from "@/lib/tender-store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const sector = searchParams.get("sector") || "";
  const region = searchParams.get("region") || "";
  const source = searchParams.get("source") || "";
  let tenders = await getAllTenders();
  if (q) {
    const lq = q.toLowerCase();
    tenders = tenders.filter((t) =>
      `${t.title} ${t.issuer} ${t.description || ""} ${t.sector} ${t.region}`.toLowerCase().includes(lq),
    );
  }
  if (category) tenders = tenders.filter((t) => t.category === category);
  if (sector) tenders = tenders.filter((t) => t.sector === sector);
  if (region) tenders = tenders.filter((t) => t.region === region);
  if (source) tenders = tenders.filter((t) => t.source === source);
  return NextResponse.json({ tenders, total: tenders.length });
}
