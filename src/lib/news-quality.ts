/**
 * News text quality.
 *
 * Telegram channels mix real reporting with adverts, and Ethiopian posts often
 * start with a full sentence plus a dateline ("… ጀመረ አዲስ አበባ፣ ሕዳር 22፣ 2019 (ኤፍ ኤም ሲ)").
 * Both make a headline look broken in the lead card, so headlines are condensed
 * here and obvious adverts are dropped before they reach the feed.
 */

/** Headline cap in characters. Cards also clamp, but the stored text should
 * already be a readable length for the stream and the bot. */
const MAX_HEADLINE = 110;

/** Clause breaks a headline may be shortened at, best first. */
const CLAUSE_BREAKS = ["።", "፧", "፤", "፣", ".", "!", "?", ";", "—", "–", ","];

/**
 * Shorten at a clause boundary when one is close enough, else at a word
 * boundary, and mark the cut. Never leaves the last word of a sentence off.
 */
function shorten(h: string, max: number): string {
  if (h.length <= max) return h;
  const window = h.slice(0, max);
  let at = -1;
  for (const mark of CLAUSE_BREAKS) {
    const i = window.lastIndexOf(mark);
    if (i > at) at = i;
  }
  if (at > 40) return h.slice(0, at + 1).replace(/[\s,፣;፤–—-]+$/, "") + "…";
  const space = window.lastIndexOf(" ");
  return (space > 40 ? window.slice(0, space) : window).replace(/[\s,፣;፤–—-]+$/, "") + "…";
}

/** Telegram posts carry decoration separators; cards should never show them. */
export function cleanSummary(raw: string): string {
  return (raw || "")
    .replace(/[+=_*~^]{2,}/g, " ")
    .replace(/#[\p{L}\p{N}_]+/gu, " ")
    .replace(/\s*[|¦]\s*/g, " ")
    .replace(/\s*https?:\/\/\S+\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Dateline tails that belong to the article body, not the headline. */
const DATELINE = /\s*(አዲስ\s*አበባ|Addis\s*Ababa)[፣,–-].*$/i;

/**
 * Strong selling signals. A real report can mention "real estate" or use an
 * emoji, so those are not enough on their own — these are.
 */
const PROMO_SIGNALS = [
  /moved to another channel/i,
  /(ለሽያጭ|ይዘዙ|ይግዙ|ይደውሉ|ያሸንፉ|ይመዝገቡ|ቅናሽ|እቁብ)/,
  /(treadmill|dumbel|basket\s*bord|ቴምር)/i,
  /(order\s*now|call\s*now|for\s*sale|discount|whatsapp)/i,
  /(argadhaa|affeeruu)/i,
  /share\s*(&|and)\s*forward/i,
];

/** A product list rather than a sentence: two or more pin markers. */
function looksLikeProductList(headline: string): boolean {
  return (headline.match(/📍/g) || []).length >= 2;
}

export function isPromotional(headline: string, summary = ""): boolean {
  const h = (headline || "").replace(/\s+/g, " ").trim();
  if (!h) return true;
  // A bare link is not a headline.
  if (/^https?:\/\//i.test(h)) return true;
  if (/^update\s*["“”']?$/i.test(h)) return true;
  if (looksLikeProductList(h)) return true;
  if (PROMO_SIGNALS.some((re) => re.test(h))) return true;
  // A very short headline is only a teaser when the post links to a promo; real
  // short headlines exist ("ሕዳር ፅዮን"), so length alone must not drop them.
  if (h.length < 15 && /(bit\.ly|telebirr|ቴሌብር|promo|subscribe|join)/i.test(summary)) return true;
  return false;
}

/** "…ጀመረ አዲስ አበባ፣ ሕዳር 22፣ 2019 (ኤፍ ኤም ሲ) …" → "…ጀመረ". */
export function condenseHeadline(raw: string): string {
  let h = (raw || "").replace(/\s+/g, " ").trim();
  if (!h) return "";

  // Strip channel decoration: runs of + = _ * ~ used as separators, pipes, and
  // leading symbol/emoji noise before the actual words.
  h = h
    .replace(/[+=_*~^#]{2,}/g, " ")
    .replace(/\.{2,}/g, "…")
    .replace(/\s*[|¦]\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  h = h.replace(/^[^\p{L}\p{N}]+/u, "").trim();
  if (!h) return "";

  // A channel tag usually closes the real headline ("… ታቅዷል #ጋዜጣ_ፕላስ …");
  // the text after it is body copy. Cut there before stripping the tag itself.
  const tagAt = h.search(/\s#\S+/u);
  if (tagAt > 25) h = h.slice(0, tagAt).trim();
  h = h.replace(/#[\p{L}\p{N}_]+/gu, " ").replace(/\s+/g, " ").trim();

  // Drop an appended dateline and anything after it — but only when it trails
  // the sentence. A post that opens with "Addis Ababa, …" keeps its text.
  const datelineAt = h.search(DATELINE);
  if (datelineAt > 25) h = h.slice(0, datelineAt).trim();

  // Keep the first sentence when the post ran several together.
  const sentence = h.match(/^[^.!?።፧]+[.!?።፧]?/);
  if (sentence) {
    const first = sentence[0].trim();
    if (first.length >= 25) h = first;
  }

  // Some channels publish an already-truncated teaser ("… በጀት ዓመት ከ1",
  // "… ጉባኤ በ"); drop the dangling little fragment so the card does not end on
  // half a word or a bare Amharic prefix particle.
  if (!/[.!?…።፧]$/.test(h)) {
    const words = h.split(" ");
    const last = words[words.length - 1] || "";
    if (words.length > 4 && (/^\d{1,2}$/.test(last) || last.length <= 2)) {
      h = words.slice(0, -1).join(" ");
    }
  }

  h = shorten(h, MAX_HEADLINE);
  return h.replace(/\s+/g, " ").replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

/** Words only, so punctuation and decoration do not break a comparison. */
function words(s: string): string[] {
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
}

/**
 * Telegram posts repeat their headline as the first line of the body. The card
 * already shows the headline, so the repetition makes it look doubled.
 */
function dropLeadingHeadline(headline: string, summary: string): string {
  const h = words(headline);
  if (h.length < 4) return summary;
  let s = summary;
  for (let pass = 0; pass < 3; pass++) {
    const parts = s.split(/\s+/);
    const key = words(s);
    let n = 0;
    while (n < h.length && n < key.length && key[n] === h[n]) n++;
    if (n < h.length) return s; // only cut when the whole headline is at the start
    s = parts.slice(n).join(" ").replace(/^[\s\-–—:፣,፤|.]+/u, "").trim();
    if (!s) return "";
  }
  return s;
}

/** "… ጉባኤውን ጀመረ አዲስ አበባ፣ ሕዳር 22፣ 2019 (ኤፍ ኤም ሲ) የ…" → drop the dateline. */
const BODY_DATELINE = /\s*(?:አዲስ\s*አበባ|Addis\s*Ababa)[፣,]\s*[^()]{0,40}\([^)]{1,40}\)\s*/gi;

/**
 * The body a card shows under its headline: the headline repetition and any
 * inline dateline removed, and a cut-off teaser marked with an ellipsis instead
 * of stopping mid-word.
 */
export function presentSummary(headline: string, raw: string): string {
  let s = cleanSummary(raw || "");
  if (!s) return "";
  s = dropLeadingHeadline(headline || "", s);
  s = s.replace(BODY_DATELINE, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/^[\s\-–—:፣,፤|.]+/u, "").trim();
  if (s.length < 25) return ""; // nothing left once the headline is gone
  if (!/[.!?…።፧][”"']?$/.test(s)) s += "…";
  return s;
}
