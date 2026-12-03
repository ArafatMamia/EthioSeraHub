/** Detect a content language from scraped text: Amharic (Ethiopic script),
 *  Oromo (common Afaan Oromoo words), otherwise English. */
export function detectLanguage(text: string): "Amharic" | "Oromo" | "English" {
  if (/[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF]/.test(text)) return "Amharic";
  const lower = (text || "").toLowerCase();
  const oromoHints = ["afaan", "oromoo", "oromo", "galmee", "hojii", "barumsa", "mana", "qonna", "seera", "mootummaa"];
  if (oromoHints.some((w) => lower.includes(w))) return "Oromo";
  return "English";
}

/** Extract a deadline date (YYYY-MM-DD) from text, tolerating ordinals like "16th". */
export function extractDeadline(text: string): string {
  if (!text) return "";
  const labeled = text.match(/(?:deadline|due|apply by|closing|last date)[:\s]*([^\n]{4,60})/i);
  const src = labeled ? labeled[1] : text;
  const dateRe = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4}/i;
  const dm = src.match(dateRe);
  if (dm) {
    const raw = dm[0].replace(/(\d+)(st|nd|rd|th)/i, "$1");
    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    return dm[0];
  }
  const num = src.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/);
  return num ? num[0] : "";
}

/** Extract an employer name from common afriwork-style blocks ("Private Client\nN Jobs Posted"). */
export function extractEmployer(text: string): string {
  if (!text) return "";
  const m = text.match(/_{3,}\s*\n?\s*([^\n_]{2,60})\s*\n?\s*\d+\s+Jobs Posted/i);
  if (m) return m[1].trim();
  if (/Private Client/i.test(text)) return "Private Client";
  return "";
}

/** Glyphs that introduce a bullet or a new section in scraped Ethiopian job posts. */
const SECTION_MARKERS = /[●○◉✅✔✓★☆■□▪▫➲▶►⏳⚠⚫⚪◆◇◈•]/;

/**
 * Normalises scraped listing text so section marks (●, ○, ✅, ★, ■ …) start a
 * new line instead of running into one paragraph, and so repeated blank lines
 * collapse. Display sites use `whitespace-pre-line`, so the newlines are kept.
 */
export function normalizeDescription(input: string): string {
  if (!input) return "";
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u200b\ufeff\u200e\u200f]/g, "")
    .replace(new RegExp(`[ \\t]*(${SECTION_MARKERS.source})`, "g"), "\n$1")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line !== "")
    .join("\n");
}

/** Convert a scraped HTML fragment into plain text while keeping its line breaks. */
export function htmlToText(input: string, decode: (s: string) => string): string {
  const withBreaks = input
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n");
  const plain = decode(withBreaks.replace(/<[^>]+>/g, " "));
  return normalizeDescription(plain);
}
