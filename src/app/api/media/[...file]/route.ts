import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { mediaDir } from "@/lib/telegram/media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  mp4: "video/mp4",
};

/** Serves photos downloaded through the Bot API from .data/media. */
export async function GET(_req: Request, ctx: { params: Promise<{ file: string[] }> }) {
  const { file } = await ctx.params;
  const segments = Array.isArray(file) ? file : [];
  if (!segments.length || segments.some((s) => !/^[A-Za-z0-9_-]+(\.[A-Za-z0-9]+)?$/.test(s) || s.includes(".."))) {
    return new NextResponse("Not found", { status: 404 });
  }
  const name = segments.join("/");
  const full = path.join(mediaDir(), name);
  if (!full.startsWith(mediaDir())) return new NextResponse("Not found", { status: 404 });
  if (!fs.existsSync(full)) return new NextResponse("Not found", { status: 404 });

  const ext = (name.match(/\.([A-Za-z0-9]+)$/)?.[1] || "").toLowerCase();
  const body = fs.readFileSync(full);
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream",
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
