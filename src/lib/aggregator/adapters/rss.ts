import type { SourceAdapter, SourceConfig, RawJob, RawArticle } from "../types";
import { htmlToText, extractDeadline, extractEmployer, detectLanguage } from "@/lib/text";

function getTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i");
  const m = xml.match(re);
  if (!m) return "";
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

function getAttr(xml: string, tag: string, attr: string): string {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']*)["']`, "i");
  const m = xml.match(re);
  return m ? m[1] : "";
}

function stripHtml(s: string): string {
  return htmlToText(s, decodeEntities);
}

/** Deterministic short id so the same feed item keeps the same job id across
 * runs. A time-based id made every aggregation look like a brand new job:
 * it reposted duplicates to Telegram and broke already-published job links. */
function stableKey(parts: string): string {
  let h = 2166136261;
  for (let i = 0; i < parts.length; i++) {
    h ^= parts.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function decodeEntities(s: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    mdash: "—",
    ndash: "–",
    hellip: "…",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
  };
  return s.replace(/&(#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = parseInt(body.slice(2), 16);
      return isNaN(code) ? m : String.fromCodePoint(code);
    }
    if (body.startsWith("#")) {
      const code = parseInt(body.slice(1), 10);
      return isNaN(code) ? m : String.fromCodePoint(code);
    }
    return named[body.toLowerCase()] ?? m;
  });
}

export const rssAdapter: SourceAdapter = {
  async fetch(source: SourceConfig) {
    const url = source.url;
    if (!url) return {};
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    if (!res.ok) throw new Error(`RSS fetch failed: ${res.status}`);
    const xml = await res.text();
    const now = new Date().toISOString();
    const items: string[] = [];
    // RSS items
    let m: RegExpExecArray | null;
    const itemRe = /<item[\s\S]*?<\/item>/gi;
    while ((m = itemRe.exec(xml)) !== null) items.push(m[0]);
    // Atom entries
    const entryRe = /<entry[\s\S]*?<\/entry>/gi;
    while ((m = entryRe.exec(xml)) !== null) items.push(m[0]);
    if (items.length === 0) {
      // try splitting by <item
      return {};
    }

    if (source.pillar === "jobs") {
      const jobs: RawJob[] = items.map((it, i) => {
        const title = stripHtml(getTag(it, "title"));
        const link = getTag(it, "link") || getAttr(it, "link", "href");
        const desc = stripHtml(getTag(it, "description") || getTag(it, "summary") || getTag(it, "content"));
        const pub = getTag(it, "pubDate") || getTag(it, "published") || getTag(it, "updated");
        return {
          id: `${source.id}-${stableKey(link || title || String(i))}`,
          title,
          organization: extractEmployer(desc),
          description: desc ? desc.slice(0, 1500) : undefined,
          category: "Information Technology",
          location: "",
          region: "",
          employmentType: "Full-time",
          experience: "",
          education: "",
          deadline: extractDeadline(desc),
          published: pub ? new Date(pub).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
          language: detectLanguage(desc),
          arrangement: "On-site",
          skills: [],
          responsibilities: [],
          requirements: [],
          applicationLink: link,
          source: new URL(url).hostname,
          verified: source.verified,
          sourceId: source.id,
          fetchedAt: now,
        };
      });
      return { jobs };
    }

    const articles: RawArticle[] = items.map((it, i) => {
      const headline = stripHtml(getTag(it, "title"));
      const link = getTag(it, "link") || getAttr(it, "link", "href");
      const summary = stripHtml(getTag(it, "description") || getTag(it, "summary") || getTag(it, "content"));
      const pub = getTag(it, "pubDate") || getTag(it, "published") || getTag(it, "updated");
      return {
        id: `${source.id}-${stableKey(link || headline || String(i))}`,
        headline,
        summary,
        publisher: source.name,
        category: "Ethiopian News",
        language: "English",
        published: pub ? new Date(pub).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        link,
        sourceId: source.id,
        fetchedAt: now,
      };
    });
    return { articles };
  },
};