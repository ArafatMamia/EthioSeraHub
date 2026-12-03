import type { SourceAdapter, SourceConfig, RawArticle, RawJob } from "../types";
import { htmlToText, normalizeDescription, detectLanguage, extractDeadline, extractEmployer } from "@/lib/text";
import { botConfigured } from "@/lib/telegram/api";
import { postsForChannel, syncBotInbox, botPostDate, type BotPost } from "@/lib/telegram/inbox";
import { cacheTelegramPhoto } from "@/lib/telegram/media";

const ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
};

function decodeEntities(s: string): string {
  return s.replace(/&(?:#[0-9]+|#x[0-9a-fA-F]+|[a-zA-Z]+);/g, (m) => {
    if (ENTITY_MAP[m]) return ENTITY_MAP[m];
    const num = m.match(/^&#(\d+);$/);
    if (num) return String.fromCharCode(parseInt(num[1], 10));
    const hex = m.match(/^&#x([0-9a-fA-F]+);$/);
    if (hex) return String.fromCharCode(parseInt(hex[1], 16));
    return m;
  });
}

function stripTags(s: string): string {
  // Keep the post's line structure: <br>/</p> become newlines and section
  // marks (●, ○, ✅ …) start their own line.
  return htmlToText(s, decodeEntities);
}

function hasEthiopic(s: string): boolean {
  return /[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF]/.test(s);
}

async function fetchOgImage(postUrl: string): Promise<string | undefined> {
  try {
    const res = await fetch(postUrl, { headers: { "User-Agent": "Mozilla/5.0 (EthioHub/1.0)" } });
    if (!res.ok) return undefined;
    const html = await res.text();
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    return m ? m[1] : undefined;
  } catch {
    return undefined;
  }
}

function extractDate(s: string): string | null {
  const dateRe = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s*\d{4})/i;
  const m = s.match(dateRe);
  if (!m) return null;
  const parsed = tryParseDate(m[1]);
  return parsed || m[1];
}

function parseDeadline(text: string): string {
  const labeled = text.match(/(?:deadline|due|apply by|closing|last date)[:\s]*([^\n]{4,60})/i);
  if (labeled) {
    const d = extractDate(labeled[1]);
    if (d) return d;
    return labeled[1].trim().slice(0, 40);
  }
  const d = extractDate(text);
  return d || "";
}

function tryParseDate(s: string): string | null {
  const d = new Date(s);
  if (isNaN(d.getTime())) return null;
  // Use the local calendar day: toISOString() shifts date-only values ("Dec 20,
  // 2026" parsed at local midnight) back a day in UTC+ timezones.
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseJob(text: string, source: SourceConfig, i: number, now: string, msgId: string, channel: string): RawJob {
  const postUrl = `https://t.me/${channel}/${msgId}`;
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  let rawTitle = lines[0] || text;
  // cut title at common separators
  rawTitle = rawTitle.split(/♦|■|Deadline|Location|—|Job Summary|Job Description|Requirements|Responsibilities|Qualifications/i)[0].trim();
  // remove brace groups first, then strip leading markers
  rawTitle = rawTitle.replace(/\{[^}]*\}/g, "").replace(/^[^a-zA-Z0-9\u1200-\u137F]+/, "").trim();
  const title = rawTitle.slice(0, 90).trim() || text.slice(0, 90).trim();

  // organization: the hiring employer only — never the channel that posted it.
  let organization = "";
  const orgMatch = text.match(/(?:company|organization|org|institution|employer)[:\s]+([^\n]{3,60})/i);
  if (orgMatch) {
    const cand = orgMatch[1].trim().replace(/https?:\/\/\S+/g, "").trim().slice(0, 60);
    // sanity: reject sentence-like captures
    if (!/\b(is|and|the|a|for|with|of)\b/i.test(cand) && cand.split(/\s+/).length <= 5) {
      organization = cand.replace(/^\d+\s+/, "");
    }
  }
  if (!organization) {
    const jv = title.match(/^(.+?)\s+(?:job vacancy|vacancy announcement|hiring)/i);
    if (jv) {
      organization = jv[1].replace(/[^\w\s&.-]/g, "").trim().replace(/^\d+\s+/, "").slice(0, 60);
    } else {
      const dash = title.match(/^(.+?)\s*[-–—]\s*.+/);
      if (dash) organization = dash[1].replace(/[^\w\s&.-]/g, "").trim().replace(/^\d+\s+/, "").slice(0, 60);
    }
  }
  const genericOrg = /^(vacancy announcement|new vacancy|job vacancy|job announcement|hiring)$/i.test(organization.trim());
  if (!organization || organization.length < 2 || organization === source.name || genericOrg) {
    // [ \t] instead of \s: the employer must stay on one line, otherwise the
    // match runs across the post's line breaks into the next section.
    const plc = text.match(/\b([A-Z][\w&.\-]*(?:[ \t]+[A-Z][\w&.\-]*)*?[ \t]+(?:PLC|Ltd|LLC|Inc|Company|Trading|Hotel|Services|Bank|University|College|Hospital|Factory|Enterprise|Group|Agency))\b/);
    if (plc) organization = plc[1].trim().slice(0, 60);
  }
  if (genericOrg) organization = "";

  const locMatch = text.match(/(?:location|place|city|site)[:\s]+([^♦■●\n]{3,60})/i);
  let location = "";
  if (locMatch) {
    const cand = locMatch[1].trim().replace(/[●•○].*$/, "").trim().slice(0, 60);
    if (!/\b(is|and|the|a|for|with|of|supervision)\b/i.test(cand) && cand.split(/\s+/).length <= 6) {
      location = cand;
    }
  }

  const urlMatch = text.match(/https?:\/\/[^\s]+/);
  const applicationLink = urlMatch ? urlMatch[0] : postUrl;

  const deadline = parseDeadline(text) || extractDeadline(text);

  const employmentType = /contract/i.test(text) ? "Contract" : /part[- ]?time/i.test(text) ? "Part-time" : /intern/i.test(text) ? "Internship" : "Full-time";
  const arrangement = /remote/i.test(text) ? "Remote" : /hybrid/i.test(text) ? "Hybrid" : "On-site";

  if (!organization) organization = extractEmployer(text);

  const category = /IT|software|developer|tech/i.test(text) ? "Information Technology"
    : /finance|account/i.test(text) ? "Finance & Accounting"
    : /health|nurse|doctor/i.test(text) ? "Healthcare & Medical"
    : /ngo|humanitarian/i.test(text) ? "NGO & Non-Profit"
    : /education|teacher/i.test(text) ? "Education & Teaching"
    : /engineering/i.test(text) ? "Engineering"
    : "Administration & Office";

  return {
    id: `${source.id}-tw-${msgId}`,
    title,
    organization,
    description: normalizeDescription(text.slice(0, 1500))
      .replace(/\s+(Job Type:|Work Location:|Location:|Salary(?:\/Compensation)?:|Compensation:|Deadline:|Description\s*:|Education:|Experience:|Skills:|Requirements:|Responsibilities:|Qualifications:)/g, "\n$1"),
    category,
    location,
    region: "",
    employmentType,
    experience: "",
    education: "",
    salary: undefined,
    deadline,
    published: new Date().toISOString().slice(0, 10),
    language: detectLanguage(text),
    arrangement,
    skills: [],
    responsibilities: [],
    requirements: [],
    applicationLink,
    source: source.name,
    verified: source.verified,
    sourceId: source.id,
    fetchedAt: now,
  };
}

/**
 * A channel post delivered by the bot: exact text and dates, plus the original
 * photo instead of the 320px preview the public channel page serves.
 */
export async function articleFromBotPost(post: BotPost, source: SourceConfig, now: string): Promise<RawArticle> {
  const text = post.text;
  const channel = post.chat.replace(/^@/, "");
  const postUrl = `https://t.me/${channel}/${post.messageId}`;
  const image = (post.photo ? await cacheTelegramPhoto(post.photo) : undefined) || (await fetchOgImage(postUrl));
  const linkMatch = text.match(/https?:\/\/[^\s]+/);
  const sentence = text.split(/[።.!?]/)[0].replace(/\s+/g, " ").trim();
  const headline = (sentence.length > 5 ? sentence : text).replace(/\s+/g, " ").slice(0, 120).trim();

  return {
    id: `${source.id}-tg-${post.messageId}`,
    headline: headline || text.slice(0, 80),
    summary: text.slice(0, 500),
    publisher: source.name,
    category: "Ethiopian News",
    language: detectLanguage(text),
    published: botPostDate(post),
    image,
    link: linkMatch ? linkMatch[0] : postUrl,
    sourceId: source.id,
    fetchedAt: now,
  };
}

function uniqueJobs(jobs: RawJob[]): RawJob[] {
  const seen = new Set<string>();
  return jobs.filter((j) => {
    const k = (j.title || "").toLowerCase().slice(0, 60);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function scrapeWindow(starts: { id: string }[]): { min: number; max: number; ids: number[] } | undefined {
  const ids = starts.map((s) => Number(s.id)).filter((n) => Number.isFinite(n) && n > 0);
  if (!ids.length) return undefined;
  return { min: Math.min(...ids), max: Math.max(...ids), ids };
}

function uniqueArticles(articles: RawArticle[]): RawArticle[] {
  const seen = new Set<string>();
  return articles.filter((a) => {
    const k = (a.headline || "").toLowerCase().slice(0, 60);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export const telegramWebAdapter: SourceAdapter = {
  async fetch(source: SourceConfig) {
    const channel = (source.channel || "").replace(/^@/, "");
    if (!channel) return {};

    // Preferred path: the bot is in the channel, so posts arrive with full text,
    // exact dates and full-resolution photos. Falls back to the public page.
    if (botConfigured()) {
      await syncBotInbox();
      const botPosts = postsForChannel(channel, 40).filter((p) => p.text);
      if (botPosts.length) {
        const botNow = new Date().toISOString();
        const botIds = botPosts.map((p) => p.messageId);
        const window = { min: Math.min(...botIds), max: Math.max(...botIds), ids: botIds };
        if (source.pillar === "jobs") {
          const jobs: RawJob[] = botPosts.map((p, i) => {
            const job = parseJob(p.text, source, i, botNow, String(p.messageId), channel);
            job.published = botPostDate(p);
            return job;
          });
          return { jobs: uniqueJobs(jobs).slice(0, 40), window };
        }
        const articles: RawArticle[] = [];
        for (const post of botPosts.slice(0, 12)) {
          articles.push(await articleFromBotPost(post, source, botNow));
        }
        return { articles: uniqueArticles(articles).slice(0, 30), window };
      }
    }

    const url = `https://t.me/s/${channel}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (EthioHub/1.0)" } });
    if (!res.ok) throw new Error(`Telegram web preview fetch failed: ${res.status}`);
    const html = await res.text();
    const now = new Date().toISOString();

    const postRe = /data-post="[^"]*\/(\d+)"/g;
    const starts: { id: string; index: number }[] = [];
    let pm: RegExpExecArray | null;
    while ((pm = postRe.exec(html)) !== null) {
      starts.push({ id: pm[1], index: pm.index });
    }

    const isJobs = source.pillar === "jobs";

    if (isJobs) {
      const jobs: RawJob[] = [];
      let i = 0;
      for (let s = 0; s < starts.length; s++) {
        const start = starts[s].index;
        const end = s + 1 < starts.length ? starts[s + 1].index : html.length;
        const block = html.slice(start, end);

        const textMatch = block.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
        const text = textMatch ? stripTags(textMatch[1]) : "";
        if (!text || text.length < 30) continue;

        // skip obvious non-job posts
        if (/subscribe|join|follow|advertisement|promo/i.test(text) && text.length < 80) continue;

        const dateMatch = block.match(/<time[^>]*datetime="([^"]*)"/);
        const published = dateMatch ? new Date(dateMatch[1]).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

        const job = parseJob(text, source, i, now, starts[s].id, channel);
        job.published = published;
        jobs.push(job);
        i++;
      }
      // dedup within fetch by title
      const seen = new Set<string>();
      const unique = jobs.filter((j) => {
        const k = (j.title || "").toLowerCase().slice(0, 60);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      return { jobs: unique.slice(0, 40), window: scrapeWindow(starts) };
    }

    // news articles
    const articles: RawArticle[] = [];
    let i = 0;
    for (let s = 0; s < starts.length; s++) {
      const start = starts[s].index;
      const end = s + 1 < starts.length ? starts[s + 1].index : html.length;
      const block = html.slice(start, end);

      const textMatch = block.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
      const text = textMatch ? stripTags(textMatch[1]) : "";
      if (!text || text.length < 20) continue;

      const dateMatch = block.match(/<time[^>]*datetime="([^"]*)"/);
      const published = dateMatch ? new Date(dateMatch[1]).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

      const imgMatch = block.match(/background-image:url\('([^']+)'\)/);
      const inPageImg = imgMatch && !imgMatch[1].includes("telegram.org/img/emoji") ? imgMatch[1] : undefined;

      const linkMatch = text.match(/https?:\/\/[^\s]+/);

      const sentence = text.split(/[።.!?]/)[0].replace(/\s+/g, " ").trim();
      const firstLine = (sentence.length > 5 ? sentence : text).replace(/\s+/g, " ").slice(0, 120).trim();

      const msgId = starts[s].id;
      const postUrl = `https://t.me/${channel}/${msgId}`;

      let image = inPageImg;
      const og = await fetchOgImage(postUrl);
      if (og) image = og;

      articles.push({
        id: `${source.id}-tw-${msgId}`,
        headline: firstLine || text.slice(0, 80),
        summary: text.slice(0, 500),
        publisher: source.name,
        category: "Ethiopian News",
        language: detectLanguage(text),
        published,
        image,
        link: linkMatch ? linkMatch[0] : postUrl,
        sourceId: source.id,
        fetchedAt: now,
      });
      i++;
    }

    const seen = new Set<string>();
    const unique = articles.filter((a) => {
      const k = (a.headline || "").toLowerCase().slice(0, 60);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    return { articles: unique.slice(0, 30), window: scrapeWindow(starts) };
  },
};