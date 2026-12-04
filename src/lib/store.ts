import fs from "node:fs";
import path from "node:path";
import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import { condenseHeadline, presentSummary } from "@/lib/news-quality";
import { normalizeDescription, extractDeadline, extractEmployer } from "@/lib/text";
import jobsSnapshot from "@/data/snapshot/jobs.json";
import articlesSnapshot from "@/data/snapshot/articles.json";
import { readHostedJobs } from "@/lib/hosted-store";
import { isServerless } from "@/lib/runtime";
import { sanitizeText } from "@/lib/sanitize";

export { sanitizeText };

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

function sanitizeJob(j: any): any {
  if (!j || typeof j !== "object") return j;
  const out = { ...j };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === "string") out[k] = sanitizeText(out[k]);
    else if (Array.isArray(out[k])) out[k] = out[k].map((x: any) => (typeof x === "string" ? sanitizeText(x) : x));
  }
  if (typeof out.description === "string") {
    out.description = normalizeDescription(out.description).replace(/\s+(Job Type:|Work Location:|Location:|Salary(?:\/Compensation)?:|Compensation:|Deadline:|Description\s*:|Education:|Experience:|Skills:|Requirements:|Responsibilities:|Qualifications:)/g, "\n$1");
  }
  if (!out.deadline && typeof out.description === "string") out.deadline = extractDeadline(out.description);
  if (!out.organization && typeof out.description === "string") out.organization = extractEmployer(out.description);
  return out;
}

function sanitizeArticle(a: any): any {
  if (!a || typeof a !== "object") return a;
  const out = { ...a };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === "string") out[k] = sanitizeText(out[k]);
  }
  // Re-apply news quality so stored/snapshot data reads as cleanly as freshly
  // ingested data, even if it was saved by an older version of the aggregator.
  if (typeof out.headline === "string") {
    const cleaned = condenseHeadline(out.headline);
    if (cleaned) out.headline = cleaned;
  }
  if (typeof out.summary === "string") {
    out.summary = presentSummary(out.headline || "", out.summary);
  }
  return out;
}

function readJson<T>(file: string, fallback: T): T {
  try {
    // Read-only: creating the directory here fails on a hosted filesystem and
    // would send us to `fallback` before the committed snapshot is tried.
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
  // A hosted filesystem is read-only (ENOENT on mkdir /var/task/.data). Nothing
  // reads these writes there: pages use the committed snapshot.
  if (isServerless()) return;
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
    .map((item, index) => ({
      item,
      index,
      time: publishedTime(item.published || ""),
      fetched: publishedTime((item as { fetchedAt?: string }).fetchedAt || ""),
    }))
    .sort((a, b) => (b.time - a.time) || (b.fetched - a.fetched) || (a.index - b.index))
    .map((entry) => entry.item);
}

/** The day boundary matters: a listing expires at midnight even though the
 * file on disk has not changed, so the cache must not outlive the day. */
function dayKey(): string {
  return new Date().toDateString();
}

let jobsCache: { mtime: number; day: string; data: Job[] } | null = null;
export function getJobs(): Job[] {
  // Cache by file mtime so repeated navigations don't re-read/sanitize/sort
  // the whole store on every request.
  const p = path.join(DATA_DIR, "jobs.json");
  let mtime = -1;
  try { mtime = fs.statSync(p).mtimeMs; } catch { mtime = -1; }
  const day = dayKey();
  if (jobsCache && jobsCache.mtime === mtime && jobsCache.day === day) return jobsCache.data;
  // Do not auto-seed: jobs must come from real sources only.
  const stored = readJson<Job[]>("jobs.json", []);
  const items = stored.length > 0 ? stored : (jobsSnapshot as unknown as Job[]).map(sanitizeJob);
  // Only approved (or legacy unlabelled) listings are public; pending/rejected
  // submissions stay in the moderation queue.
  const publicItems = items.filter((j) => !j.moderationStatus || j.moderationStatus === "approved");
  // A listing whose deadline has passed is no longer shown, even if no
  // aggregation has run since (hosted builds never aggregate).
  const result = sortByPublished(activeJobs(publicItems));
  jobsCache = { mtime, day, data: result };
  return result;
}

/** Every live job: the file store plus any jobs posted while running on
 * Netlify, where the filesystem is read-only and Blobs holds the additions. */
export async function getAllJobs(): Promise<Job[]> {
  const base = getJobs();
  const hosted = await readHostedJobs();
  if (!hosted.length) return base;
  const seen = new Set(base.map((j) => j.id));
  const merged = [
    ...hosted.filter((j) => j && j.id && !seen.has(j.id)).map(sanitizeJob),
    ...base,
  ];
  return sortByPublished(activeJobs(merged));
}

/** Raw local jobs, including pending/rejected and expired listings, for moderation. */
export function getJobsRaw(): Job[] {
  const stored = readJson<Job[]>("jobs.json", []);
  const items = stored.length > 0 ? stored : (jobsSnapshot as unknown as Job[]).map(sanitizeJob);
  return sortByPublished(items);
}

/** All jobs including pending/rejected, for moderation and insights. */
export async function getAllJobsRaw(): Promise<Job[]> {
  const base = getJobsRaw();
  const hosted = await readHostedJobs();
  if (!hosted.length) return base;
  const seen = new Set(base.map((j) => j.id));
  const merged = [
    ...hosted.filter((j) => j && j.id && !seen.has(j.id)).map(sanitizeJob),
    ...base,
  ];
  return sortByPublished(merged);
}

export function saveJobs(jobs: Job[]) {
  writeJson("jobs.json", jobs);
  jobsCache = null;
}

let articlesCache: { mtime: number; data: Article[] } | null = null;
export function getArticles(): Article[] {
  const p = path.join(DATA_DIR, "articles.json");
  let mtime = -1;
  try { mtime = fs.statSync(p).mtimeMs; } catch { mtime = -1; }
  if (articlesCache && articlesCache.mtime === mtime) return articlesCache.data;
  // Do not auto-seed: news must come from real sources only.
  const stored = readJson<Article[]>("articles.json", []);
  const items = stored.length > 0 ? stored : (articlesSnapshot as unknown as Article[]).map(sanitizeArticle);
  const result = sortByPublished(items);
  articlesCache = { mtime, data: result };
  return result;
}

export function saveArticles(articles: Article[]) {
  writeJson("articles.json", articles);
  articlesCache = null;
}

export function parseDeadlineDate(deadline: string): Date | null {
  if (!deadline) return null;
  const s = String(deadline).trim();
  if (!s) return null;
  // Direct parse first (handles ISO and RFC dates).
  let d = new Date(s);
  if (!isNaN(d.getTime())) return d;
  // Strip ordinal suffixes: "December 5th, 2026" -> "December 5, 2026".
  const ordinal = s.replace(/(\d+)(st|nd|rd|th)/gi, "$1");
  d = new Date(ordinal);
  if (!isNaN(d.getTime())) return d;
  // Try common "DD Month YYYY" / "Month DD YYYY" via Date.parse fallbacks.
  const cleaned = ordinal.replace(/[^\w\s,\-]/g, " ").replace(/\s+/g, " ").trim();
  d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d;
  return null;
}

export function isExpired(deadline: string): boolean {
  const d = parseDeadlineDate(deadline);
  if (!d) return false; // unparseable deadlines are kept (not auto-removed)
  // expired if deadline date is before today (start of day)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dd = new Date(d);
  dd.setHours(0, 0, 0, 0);
  return dd < today;
}

export function activeJobs(jobs: Job[]): Job[] {
  return jobs.filter((j) => !isExpired(j.deadline));
}