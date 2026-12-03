/** Strips lone surrogates and other invalid unicode that would break HTML
 * encoding and cause hydration mismatches. Shared by the site and the cron
 * pipeline so both normalize text the same way. */
export function sanitizeText(s: string): string {
  if (typeof s !== "string") return s;
  // Remove lone high/low surrogates (incomplete emoji pairs from Telegram scraping)
  return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "").replace(/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "");
}
