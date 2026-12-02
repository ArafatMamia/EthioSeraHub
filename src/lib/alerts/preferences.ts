import fs from "node:fs";
import path from "node:path";

export type RuleKey = "it" | "ngo" | "news";
export type Cadence = "instant" | "hourly" | "twice_daily";

export type CustomRule = {
  id: string;
  keywords: string;
  excluded: string;
  sector: string;
  region: string;
  minSalary: string;
  channels: string[];
};

export type AlertPreferences = {
  paused: boolean;
  cadence: Cadence;
  quietHours: boolean;
  digest: { jobs: boolean; news: boolean; currency: boolean; tenders: boolean };
  disabledRules: RuleKey[];
  rules: CustomRule[];
  updatedAt: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "alert-preferences.json");
const CADENCES: Cadence[] = ["instant", "hourly", "twice_daily"];
const RULE_KEYS: RuleKey[] = ["it", "ngo", "news"];

export function defaultPreferences(): AlertPreferences {
  return {
    paused: false,
    cadence: "instant",
    quietHours: true,
    digest: { jobs: true, news: true, currency: true, tenders: false },
    disabledRules: [],
    rules: [],
    updatedAt: new Date().toISOString(),
  };
}

export function getPreferences(): AlertPreferences {
  try {
    if (!fs.existsSync(FILE)) return defaultPreferences();
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return normalize(parsed);
  } catch {
    return defaultPreferences();
  }
}

export function savePreferences(input: unknown): AlertPreferences {
  const current = getPreferences();
  const merged = normalize({ ...current, ...(typeof input === "object" && input ? (input as any) : {}) });
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(merged, null, 2), "utf8");
  } catch {
    throw new Error("Could not save preferences");
  }
  return merged;
}

/** Quiet hours are 22:00–07:00 East Africa Time (UTC+3). */
export function isQuietHours(now: Date = new Date()): boolean {
  const eatHour = (now.getUTCHours() + 3) % 24;
  return eatHour >= 22 || eatHour < 7;
}

function clip(value: unknown, max = 80): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function normalize(raw: any): AlertPreferences {
  const base = defaultPreferences();
  const digest = raw?.digest && typeof raw.digest === "object" ? raw.digest : {};
  const disabled = Array.isArray(raw?.disabledRules)
    ? raw.disabledRules.filter((k: unknown): k is RuleKey => RULE_KEYS.includes(k as RuleKey))
    : [];
  const rules: CustomRule[] = Array.isArray(raw?.rules)
    ? raw.rules
        .filter((r: any) => r && typeof r === "object" && clip(r.keywords))
        .slice(0, 20)
        .map((r: any) => ({
          id: clip(r.id, 40) || `rule-${Date.now()}`,
          keywords: clip(r.keywords, 120),
          excluded: clip(r.excluded, 120),
          sector: clip(r.sector, 80),
          region: clip(r.region, 80),
          minSalary: clip(r.minSalary, 20),
          channels: Array.isArray(r.channels)
            ? r.channels.filter((c: unknown) => typeof c === "string").slice(0, 3)
            : ["telegram"],
        }))
    : [];

  return {
    paused: Boolean(raw?.paused),
    cadence: CADENCES.includes(raw?.cadence) ? raw.cadence : base.cadence,
    quietHours: raw?.quietHours === undefined ? base.quietHours : Boolean(raw.quietHours),
    digest: {
      jobs: digest.jobs === undefined ? base.digest.jobs : Boolean(digest.jobs),
      news: digest.news === undefined ? base.digest.news : Boolean(digest.news),
      currency: digest.currency === undefined ? base.digest.currency : Boolean(digest.currency),
      tenders: digest.tenders === undefined ? base.digest.tenders : Boolean(digest.tenders),
    },
    disabledRules: disabled,
    rules,
    updatedAt: new Date().toISOString(),
  };
}
