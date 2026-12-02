/** Detect a content language from scraped text: Amharic (Ethiopic script),
 *  Oromo (common Afaan Oromoo words), otherwise English. */
export function detectLanguage(text: string): "Amharic" | "Oromo" | "English" {
  if (/[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF]/.test(text)) return "Amharic";
  const lower = (text || "").toLowerCase();
  const oromoHints = ["afaan", "oromoo", "oromo", "galmee", "hojii", "barumsa", "mana", "qonna", "seera", "mootummaa"];
  if (oromoHints.some((w) => lower.includes(w))) return "Oromo";
  return "English";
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
