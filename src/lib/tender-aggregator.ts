import type { Tender } from "@/data/tenders";

type Feed = { url: string; source: string; region?: string; countryFilter?: string };

const FEEDS: Feed[] = [
  { url: "https://tenders.qelal.et/rss/", source: "QELAL Tenders", region: "Ethiopia" },
  { url: "https://procurement-notices.undp.org/rss_feeds/rss.xml", source: "UNDP Procurement", region: "International", countryFilter: "ETHIOPIA" },
  // AfDB feed is behind Cloudflare bot protection; provided as a verified link in the source directory instead.
];

let cache: { at: number; data: Tender[] } | null = null;
const CACHE_MS = 5 * 60 * 1000;

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x20;/g, " ");
}

function parseDate(s: string): string {
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const m2 = s.match(/([A-Z][a-z]+)\s+(\d{1,2}),?\s+(\d{4})/);
  if (m2) {
    const months: Record<string, string> = {
      January: "01", February: "02", March: "03", April: "04", May: "05", June: "06",
      July: "07", August: "08", September: "09", October: "10", November: "11", December: "12",
    };
    const mm = months[m2[1]];
    if (mm) return `${m2[3]}-${mm}-${m2[2].padStart(2, "0")}`;
  }
  return "";
}

function extractTag(body: string, tag: string): string {
  const cdata = body.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`));
  if (cdata) return cdata[1];
  const plain = body.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return plain ? plain[1] : "";
}

function parseFeed(xml: string, feed: Feed): Tender[] {
  const items: Tender[] = [];
  const itemRegex = /<item\b([^>]*)>([\s\S]*?)<\/item>/g;
  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const body = match[2];
    const aboutMatch = attrs.match(/rdf:about="([^"]+)"/);
    const about = aboutMatch ? aboutMatch[1] : "";
    const title = decodeEntities(extractTag(body, "title").trim());
    let link = extractTag(body, "link").trim();
    if (!link && about) link = about.trim();
    const descRaw = extractTag(body, "description");
    const descShort = decodeEntities(stripHtml(descRaw));
    const pubDate = (extractTag(body, "pubDate") || extractTag(body, "dc:date")).trim();
    const contentRaw = extractTag(body, "content:encoded");
    const content = decodeEntities(contentRaw);

    // UNDP-specific tags
    const undpDeadline = extractTag(body, "undpprocnot:deadline").trim();
    const undpCountry = extractTag(body, "undpprocnot:duty_station_cty").trim();
    const undpStation = extractTag(body, "undpprocnot:duty_station").trim();
    const undpArea = extractTag(body, "undpprocnot:area_desc").trim();

    const cats: string[] = [];
    const catRegex = /<category><!\[CDATA\[([\s\S]*?)\]\]><\/category>|<category>([\s\S]*?)<\/category>/g;
    let cm: RegExpExecArray | null;
    while ((cm = catRegex.exec(body)) !== null) {
      const c = (cm[1] || cm[2] || "").trim();
      if (c) cats.push(decodeEntities(c));
    }

    // deadline extraction
    let deadline = "";
    // UNDP ISO deadline first
    if (undpDeadline) {
      const iso = undpDeadline.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (iso) deadline = `${iso[1]}-${iso[2]}-${iso[3]}`;
    }
    const dlPatterns = [
      /Deadline:<\/strong>\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/i,
      /Deadline[:\s]+([0-9]{4}-[0-9]{2}-[0-9]{2})/i,
      /Application Deadline[:\s]+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i,
      /Deadline[:\s]+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i,
      /Closing Date[:\s]+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i,
      /Closing[:\s]+([0-9]{4}-[0-9]{2}-[0-9]{2})/i,
    ];
    for (const p of dlPatterns) {
      const m = (content || descShort).match(p);
      if (m) { deadline = parseDate(m[1]); if (deadline) break; }
    }
    // fallback: any ISO date in description
    if (!deadline) {
      const iso = (content || descShort).match(/(\d{4}-\d{2}-\d{2})/);
      if (iso) deadline = iso[1];
    }

    // Attach submission deadline time when available (e.g. "Submission Deadline: Dec 04, 2026, 10:00 AM")
    if (deadline && !deadline.includes("T")) {
      const timePatterns = [
        /Submission Deadline[^<]*?(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i,
        /Closing Date[^<]*?at\s+(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i,
        /Closing[:\s]+[^<]*?(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i,
        /Deadline[^<]*?(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i,
      ];
      let timeMatch: RegExpExecArray | null = null;
      for (const p of timePatterns) {
        const m = (content || descShort).match(p);
        if (m) { timeMatch = m as RegExpExecArray; break; }
      }
      if (timeMatch) {
        let hh = parseInt(timeMatch[1], 10);
        const mm = timeMatch[2];
        const mer = timeMatch[3].toUpperCase();
        if (mer === "PM" && hh < 12) hh += 12;
        if (mer === "AM" && hh === 12) hh = 0;
        deadline = `${deadline}T${String(hh).padStart(2, "0")}:${mm}:00`;
      }
    }

    // issuer
    let issuer = "";
    const issContent = content.match(/Publishing entity:<\/strong>\s*([^<]+)/i);
    if (issContent) issuer = issContent[1].trim();
    if (!issuer) {
      const parts = descShort.split("·").map((p) => p.trim());
      if (parts.length >= 2) issuer = parts[1];
    }
    if (!issuer) issuer = feed.source;

    // region
    let region = feed.region || "International";
    if (undpCountry) region = undpCountry.trim();
    else if (undpStation) region = undpStation.trim();
    else {
      const regContent = content.match(/Region:<\/strong>\s*([^<]+)/i);
      if (regContent) region = regContent[1].trim();
      if (region === (feed.region || "International")) {
        const parts = descShort.split("·").map((p) => p.trim());
        if (parts.length >= 3) region = parts[2];
      }
    }

    const sector = cats.find((c) => !/region|english|featured/i.test(c)) || "Development & NGO";
    const published = pubDate ? new Date(pubDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

    if (!title || !link) continue;
    if (!deadline) continue;

    // country filter (e.g. UNDP Ethiopia-only)
    if (feed.countryFilter) {
      const hay = `${title} ${issuer} ${region} ${descShort}`.toUpperCase();
      if (!hay.includes(feed.countryFilter.toUpperCase())) continue;
    }

    items.push({
      id: `${feed.source.toLowerCase().replace(/\s+/g, "-")}-${link.split("/").filter(Boolean).pop() || Date.now()}`,
      title,
      issuer: issuer || feed.source,
      category: "Tender",
      sector,
      region,
      deadline,
      published,
      description: descShort || title,
      applicationLink: link,
      source: feed.source,
      verified: false,
    });
  }
  return items;
}

export async function fetchAllTenderFeeds(): Promise<Tender[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const res = await fetch(feed.url, { signal: controller.signal, next: { revalidate: 300 } as any });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const xml = await res.text();
        return parseFeed(xml, feed);
      } catch (e) {
        clearTimeout(timeout);
        console.warn(`[tender-aggregator] ${feed.source} fetch failed:`, (e as Error).message);
        return [] as Tender[];
      }
    })
  );

  const seen = new Set<string>();
  const merged: Tender[] = [];
  for (const r of results) {
    const items = r.status === "fulfilled" ? r.value : [];
    for (const t of items) {
      const key = (t.applicationLink || t.title).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(t);
    }
  }

  // expired filter: date-only deadlines are kept through end of that day,
  // datetime deadlines are compared against the current moment.
  const now = new Date();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const filtered = merged.filter((t) => {
    if (!t.deadline) return true;
    const d = new Date(t.deadline);
    if (isNaN(d.getTime())) return true;
    if (!t.deadline.includes("T")) {
      const dd = new Date(d); dd.setHours(0, 0, 0, 0);
      return dd >= today;
    }
    return d.getTime() >= now.getTime();
  });

  cache = { at: Date.now(), data: filtered };
  return filtered;
}

/** Backward-compatible alias. */
export async function fetchQelalTenders(): Promise<Tender[]> {
  return fetchAllTenderFeeds();
}
