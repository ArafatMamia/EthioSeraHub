import fs from "node:fs";
import path from "node:path";
import type { Tender } from "@/data/tenders";
import { fetchQelalTenders } from "@/lib/tender-aggregator";
import tendersSnapshot from "@/data/snapshot/tenders.json";
import { isServerless } from "@/lib/runtime";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = "tenders.json";

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson<T>(fallback: T): T {
  try {
    const p = path.join(DATA_DIR, FILE);
    if (!fs.existsSync(p)) return fallback;
    const raw = fs.readFileSync(p, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(value: unknown) {
  if (isServerless()) return;
  try {
    ensureDir();
    const p = path.join(DATA_DIR, FILE);
    fs.writeFileSync(p, JSON.stringify(value, null, 2), "utf8");
  } catch (err) {
    console.warn(`[tender-store] could not persist ${FILE}: ${(err as Error).message}`);
  }
}

function isExpired(deadline: string): boolean {
  if (!deadline) return false;
  const s = String(deadline).trim();
  if (!s) return false;
  // Ordinal suffixes (e.g. "December 5th, 2026") -> "December 5, 2026"
  const ordinal = s.replace(/(\d+)(st|nd|rd|th)/gi, "$1");
  let d = new Date(s);
  if (isNaN(d.getTime())) d = new Date(ordinal);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  // Date-only deadlines are kept through the end of that day.
  if (!/T\d/.test(s) && !/\d{1,2}:\d{2}/.test(s)) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dd = new Date(d); dd.setHours(0, 0, 0, 0);
    return dd < today;
  }
  // Datetime-aware deadlines expire at the given moment.
  return d.getTime() < now.getTime();
}

function sortByPublished<T extends { published?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ta = Date.parse(a.published || "") || 0;
    const tb = Date.parse(b.published || "") || 0;
    return tb - ta;
  });
}

let cache: { mtime: number; day: string; data: Tender[] } | null = null;

export function getTenders(): Tender[] {
  const p = path.join(DATA_DIR, FILE);
  let mtime = -1;
  try { mtime = fs.statSync(p).mtimeMs; } catch { mtime = -1; }
  const day = new Date().toDateString();
  if (cache && cache.mtime === mtime && cache.day === day) return cache.data;
  const stored = readJson<Tender[]>([]);
  const items = stored.length > 0 ? stored : (tendersSnapshot as unknown as Tender[]);
  const publicItems = items.filter((t) => !t.moderationStatus || t.moderationStatus === "approved");
  const result = sortByPublished(publicItems.filter((t) => !isExpired(t.deadline)));
  cache = { mtime, day, data: result };
  return result;
}

export function getTendersRaw(): Tender[] {
  const stored = readJson<Tender[]>([]);
  const items = stored.length > 0 ? stored : (tendersSnapshot as unknown as Tender[]);
  return sortByPublished(items);
}

export function saveTenders(tenders: Tender[]) {
  writeJson(tenders);
  cache = null;
}

/** Real tenders only: fetch live QELAL feed, persist, and return it.
 *  Sample snapshot is used only as a last-resort fallback when the live feed
 *  is unavailable and nothing is stored yet. */
export async function getAllTenders(): Promise<Tender[]> {
  let live: Tender[] = [];
  try {
    live = await fetchQelalTenders();
  } catch {
    live = [];
  }
  if (live.length > 0) {
    saveTenders(live);
    cache = null;
    return sortByPublished(live.filter((t) => !isExpired(t.deadline)));
  }
  // Fall back to whatever is stored (or the snapshot) so the page is never empty.
  return getTenders();
}
