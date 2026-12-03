import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";

function norm(s: string | undefined): string {
  return (s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function jobKey(j: Partial<Job>): string {
  const title = norm(j.title);
  const org = norm(j.organization);
  const loc = norm(j.location);
  const link = (j.applicationLink || "").trim().toLowerCase();
  if (link) return `link:${link}`;
  return `title:${title}|org:${org}|loc:${loc}`;
}

export function dedupJobs(list: Job[]): Job[] {
  const seen = new Set<string>();
  const out: Job[] = [];
  for (const j of list) {
    const k = jobKey(j);
    if (seen.has(k)) continue;
    // fuzzy: also check title similarity against existing
    // Fuzzy matching needs a real employer on both sides. Comparing empty
    // organizations made every org-less vacancy look like a duplicate of any
    // other with a similar title, silently dropping newly posted jobs.
    const dup = out.find((e) => {
      const t1 = norm(e.title), t2 = norm(j.title);
      const o1 = norm(e.organization), o2 = norm(j.organization);
      return Boolean(o1) && o1 === o2 && t1.length > 8 && t2.length > 8 && (t1 === t2 || t1.includes(t2) || t2.includes(t1));
    });
    if (dup) continue;
    seen.add(k);
    out.push(j);
  }
  return out;
}

export function articleKey(a: Partial<Article>): string {
  const headline = norm(a.headline);
  const link = (a.link || "").trim().toLowerCase();
  if (link) return `link:${link}`;
  return `headline:${headline}`;
}

export function dedupArticles(list: Article[]): Article[] {
  const seen = new Set<string>();
  const out: Article[] = [];
  for (const a of list) {
    const k = articleKey(a);
    if (seen.has(k)) continue;
    const dup = out.find((e) => {
      const h1 = norm(e.headline), h2 = norm(a.headline);
      return h1.length > 10 && h2.length > 10 && (h1 === h2 || h1.includes(h2) || h2.includes(h1));
    });
    if (dup) continue;
    seen.add(k);
    out.push(a);
  }
  return out;
}