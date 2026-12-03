/**
 * Translations for the EthioSeraHub site chrome: navigation, footer, common
 * labels. English is the source of truth: `Dict` is its shape, so a new key
 * cannot be added without the other two languages being updated.
 *
 * Scope note: job posts, news articles and tool content remain in their
 * original language. The language notice tells visitors this rather than
 * pretending the whole site is translated.
 */

export const LOCALES = ["en", "am", "om"] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, { native: string; english: string }> = {
  en: { native: "English", english: "English" },
  am: { native: "አማርኛ", english: "Amharic" },
  om: { native: "Afaan Oromoo", english: "Oromo" },
};

const en = {
  nav: {
    home: "Home",
    jobs: "Jobs",
    postJob: "Post a Job",
    news: "News",
    sources: "Sources",
    alerts: "Alerts",
    saved: "Saved",
    search: "Search",
    menu: "Menu",
    close: "Close",
  },
  footer: {
    tagline: "Ethiopia-first jobs and news aggregator.",
    blurb: "Connecting you to opportunities and stories from original sources.",
    explore: "Explore",
    jobs: "Jobs",
    news: "News",
    saved: "Saved",
    sources: "Sources",
    about: "About",
    contact: "Contact",
    postJob: "Post a Job",
    trust: "Trust & Policy",
    sourceTransparency: "Source transparency",
    reportFake: "Report fake jobs",
    privacy: "Privacy policy",
    terms: "Terms of service",
    copyright: "© 2026 EthioSeraHub. Content belongs to original publishers.",
  },
  common: {
    language: "Language",
    loading: "Loading…",
    viewDetails: "View Details",
    applyNow: "Apply Now",
    search: "Search",
  },
  language: {
    label: "Language",
  },
  notice:
    "Job posts and news articles remain in their original language. Navigation, the homepage and this menu are translated.",
};

export type Dict = typeof en;

const am: Dict = {
  nav: {
    home: "መነሻ",
    jobs: "ሥራዎች",
    postJob: "ሥራ ይለጥፉ",
    news: "ዜና",
    sources: "ምንጮች",
    alerts: "ማንቂያዎች",
    saved: "የተቀመጡ",
    search: "ፈልግ",
    menu: "ምናሌ",
    close: "ዝጋ",
  },
  footer: {
    tagline: "ለኢትዮጵያ የሥራና የዜና ማጠቃለያ።",
    blurb: "ከምንጮቹ በቀጥታ ከሚገኙ ዕድሎችና ዜናዎች ጋር ያገናኝዎታል።",
    explore: "ያስሱ",
    jobs: "ሥራዎች",
    news: "ዜና",
    saved: "የተቀመጡ",
    sources: "ምንጮች",
    about: "ስለ እኛ",
    contact: "አግኙን",
    postJob: "ሥራ ይለጥፉ",
    trust: "እምነትና ፖሊሲ",
    sourceTransparency: "የምንጭ ግልጽነት",
    reportFake: "የተመና ሥራዎችን ሪፖርት ያድርጉ",
    privacy: "የግላዊነት መመሪያ",
    terms: "የአገልግሎት ደንብ",
    copyright: "© 2026 EthioSeraHub. ይዘቱ ለምንጮቹ ባለቤትነት ነው።",
  },
  common: {
    language: "ቋንቋ",
    loading: "በመጫን ላይ…",
    viewDetails: "ዝርዝሮችን ይመልከቱ",
    applyNow: "አሁን ያመልክቱ",
    search: "ፈልግ",
  },
  language: {
    label: "ቋንቋ",
  },
  notice:
    "የሥራና የዜና ይዘት በመጀመሪያ ቋንቋው ይቆያል። የጣቢያው አሰሳና ዋና ገጽ ተተርጉመዋል።",
};

const om: Dict = {
  nav: {
    home: "Mana",
    jobs: "Hojiiwwan",
    postJob: "Hojii maxxansi",
    news: "Oduu",
    sources: "Maddoota",
    alerts: "Yaadachiisota",
    saved: "Kuufame",
    search: "Barbaadi",
    menu: "Baafata",
    close: "Cufi",
  },
  footer: {
    tagline: "Itoophiyaaf hojii fi oduu walitti qabaa.",
    blurb: "Fursatootaa fi oduu maddoota ofiisaanii irraa isinitti qunnamsiisa.",
    explore: "Ilaali",
    jobs: "Hojiiwwan",
    news: "Oduu",
    saved: "Kuufame",
    sources: "Maddoota",
    about: "Waa'ee keenya",
    contact: "Nu qunnamaa",
    postJob: "Hojii maxxansi",
    trust: "Amanamummaa fi Imaammata",
    sourceTransparency: "Ifa maddootaa",
    reportFake: "Hojii sobaa gabaasi",
    privacy: "Imaammata dhuunfaa",
    terms: "Haala tajaajilaa",
    copyright: "© 2026 EthioSeraHub. Qabiinsi maddoota ofiisaati.",
  },
  common: {
    language: "Afaan",
    loading: "Fe'amaa jira…",
    viewDetails: "Bal'ina ilaali",
    applyNow: "Amma iyyadhu",
    search: "Barbaadi",
  },
  language: {
    label: "Afaan",
  },
  notice:
    "Qabiinsi hojii fi oduu afaan jalqabaa isaaniin hafu. Naannoon marsariitii fi fuulli jalqabaa hiikamanii jiru.",
};

export const dictionaries: Record<Locale, Dict> = { en, am, om };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function format(text: string, vars?: Record<string, string | number>) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole,
  );
}