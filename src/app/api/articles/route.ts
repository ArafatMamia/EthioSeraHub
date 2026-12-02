import { NextResponse } from "next/server";
import { getArticles } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  let articles = getArticles();
  if (q) {
    const lq = q.toLowerCase();
    articles = articles.filter((a) => `${a.headline} ${a.summary} ${a.publisher}`.toLowerCase().includes(lq));
  }
  if (category) articles = articles.filter((a) => a.category === category);
  return NextResponse.json({ articles, total: articles.length });
}