import fs from "node:fs";
import path from "node:path";
import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import jobsSnapshot from "@/data/snapshot/jobs.json";
import articlesSnapshot from "@/data/snapshot/articles.json";

const DATA_DIR = path.join(process.cwd(), ".data");

/**
 * `.data/` is the live store: it is gitignored and lives on the machine running
 * the aggregator. A hosted deployment (Netlify/Vercel) has no such directory and
 * a read-only filesystem, so the committed snapshot in `src/data/snapshot` is
 * the fallback that makes a fresh deploy show the latest ingested content.
 */

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Strip lone surrogates and other invalid unicode that cause hydration mismatches.
export function sanitizeText(s: string): string {
  if (typeof s !== "string") return s;
  // Remove lone high/low surrogates (incomplete emoji pairs from Telegram scraping)
  return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "").replace(/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "");
}

function sanitizeJob(j: any): any {
  if (!j || typeof j !== "object") return j;
  const out = { ...j };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === "string") out[k] = sanitizeText(out[k]);
    else if (Array.isArray(out[k])) out[k] = out[k].map((x: any) => (typeof x === "string" ? sanitizeText(x) : x));
  }
  return out;
}

function sanitizeArticle(a: any): any {
  if (!a || typeof a !== "object") return a;
  const out = { ...a };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === "string") out[k] = sanitizeText(out[k]);
  }
  return out;
}

function readJson<T>(file: string, fallback: T): T {
  try {
    ensureDir();
    const p = path.join(DATA_DIR, file);
    if (!fs.existsSync(p)) return fallback;
    const raw = fs.readFileSync(p, "utf8");
    const parsed = JSON.parse(raw) as T;
    // Sanitize aggregated data to prevent hydration mismatches from invalid unicode.
    if (Array.isArray(parsed)) {
      if (file === "jobs.json") return parsed.map(sanitizeJob) as T;
      if (file === "articles.json") return parsed.map(sanitizeArticle) as T;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, value: unknown) {
  try {
    ensureDir();
    const p = path.join(DATA_DIR, file);
    fs.writeFileSync(p, JSON.stringify(value, null, 2), "utf8");
  } catch (err) {
    // Serverless filesystems are read-only; aggregation still returns its data.
    console.warn(`[store] could not persist ${file}: ${(err as Error).message}`);
  }
}

/** Parse the assorted published-date formats we ingest into a timestamp. */
function publishedTime(value: string): number {
  const s = (value || "").trim();
  if (!s) return 0;
  const direct = Date.parse(s);
  if (!isNaN(direct)) return direct;
  // "December 15th, 2026" and similar ordinal dates
  const ordinal = s.replace(/(\d+)(st|nd|rd|th)/i, "$1");
  const parsed = Date.parse(ordinal);
  return isNaN(parsed) ? 0 : parsed;
}

/** Newest first, so every listing surface starts with the latest post. */
function sortByPublished<T extends { published?: string }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index, time: publishedTime(item.published || "") }))
    .sort((a, b) => (b.time - a.time) || (a.index - b.index))
    .map((entry) => entry.item);
}

export function getJobs(): Job[] {
  // Do not auto-seed: jobs must come from real sources only.
  const stored = readJson<Job[]>("jobs.json", []);
  const items = stored.length > 0 ? stored : (jobsSnapshot as unknown as Job[]).map(sanitizeJob);
  return sortByPublished(items);
}

export function saveJobs(jobs: Job[]) {
  writeJson("jobs.json", jobs);
}

export function getArticles(): Article[] {
  // Do not auto-seed: news must come from real sources only.
  const stored = readJson<Article[]>("articles.json", []);
  const items = stored.length > 0 ? stored : (articlesSnapshot as unknown as Article[]).map(sanitizeArticle);
  return sortByPublished(items);
}

export function saveArticles(articles: Article[]) {
  writeJson("articles.json", articles);
}

export function isExpired(deadline: string): boolean {
  if (!deadline) return false;
  const d = new Date(deadline);
  if (isNaN(d.getTime())) return false;
  // expired if deadline date is before today (start of day)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}

export function activeJobs(jobs: Job[]): Job[] {
  return jobs.filter((j) => !isExpired(j.deadline));
}