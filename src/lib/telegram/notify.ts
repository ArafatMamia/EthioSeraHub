import fs from "node:fs";
import path from "node:path";
import { botConfigured, escapeHtml, sendMessage } from "./api";
import { formatArticleLines, formatJobLines, siteBase } from "./commands";
import { listActive } from "./subscribers";
import { activeJobs, getArticles, getJobs } from "@/lib/store";
import { getPreferences, isQuietHours } from "@/lib/alerts/preferences";

type BroadcastState = { sentJobs: string[]; sentArticles: string[]; lastRunAt?: string };

const DATA_DIR = path.join(process.cwd(), ".data");
const STATE_FILE = path.join(DATA_DIR, "broadcast-state.json");
const MAX_TRACKED = 800;

function readState(): BroadcastState {
  try {
    if (!fs.existsSync(STATE_FILE)) return { sentJobs: [], sentArticles: [] };
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    return {
      sentJobs: Array.isArray(parsed?.sentJobs) ? parsed.sentJobs : [],
      sentArticles: Array.isArray(parsed?.sentArticles) ? parsed.sentArticles : [],
      lastRunAt: parsed?.lastRunAt,
    };
  } catch {
    return { sentJobs: [], sentArticles: [] };
  }
}

function writeState(state: BroadcastState) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    /* best effort */
  }
}

export type BroadcastResult = {
  ok: boolean;
  error?: string;
  skipped?: "paused" | "quiet-hours";
  subscribers: number;
  delivered: number;
  failed: number;
  newJobs: number;
  newArticles: number;
};

/**
 * Sends listings that have not been pushed before to every active subscriber.
 * Call it from a scheduler (cron) after aggregation; nothing is sent twice.
 */
export async function broadcastLatest(origin?: string): Promise<BroadcastResult> {
  const base = siteBase(origin);
  const subscribers = listActive();
  const state = readState();

  // The alerts page's controls are real: pausing and quiet hours stop pushes.
  const preferences = getPreferences();
  if (preferences.paused) {
    return { ok: true, skipped: "paused", subscribers: subscribers.length, delivered: 0, failed: 0, newJobs: 0, newArticles: 0 };
  }
  if (preferences.quietHours && isQuietHours()) {
    return { ok: true, skipped: "quiet-hours", subscribers: subscribers.length, delivered: 0, failed: 0, newJobs: 0, newArticles: 0 };
  }

  if (!botConfigured()) {
    return { ok: false, error: "TELEGRAM_BOT_TOKEN not set", subscribers: subscribers.length, delivered: 0, failed: 0, newJobs: 0, newArticles: 0 };
  }

  const sentJobs = new Set(state.sentJobs);
  const sentArticles = new Set(state.sentArticles);
  const freshJobs = activeJobs(getJobs()).filter((j) => !sentJobs.has(j.id));
  const freshArticles = getArticles().filter((a) => !sentArticles.has(a.id));

  if (!freshJobs.length && !freshArticles.length) {
    return { ok: true, subscribers: subscribers.length, delivered: 0, failed: 0, newJobs: 0, newArticles: 0 };
  }

  const jobs = freshJobs.slice(0, 6);
  const articles = freshArticles.slice(0, 3);
  const header: string[] = [];
  if (jobs.length) header.push(`💼 <b>${jobs.length} new job${jobs.length === 1 ? "" : "s"}</b>`);
  if (articles.length) header.push(`📰 <b>${articles.length} new headline${articles.length === 1 ? "" : "s"}</b>`);

  const body = [
    header.join(" · "),
    "",
    jobs.length ? formatJobLines(jobs, base, 6) : "",
    articles.length ? formatArticleLines(articles, base, 3) : "",
    `<a href="${base}/jobs">See everything on EthioSeraHub</a>`,
  ]
    .filter((part) => part !== "")
    .join("\n\n");

  let delivered = 0;
  let failed = 0;
  for (const sub of subscribers) {
    try {
      await sendMessage(sub.chatId, body);
      delivered++;
    } catch {
      failed++;
    }
  }

  // Record what was attempted: a subscriber who blocked the bot must not cause
  // the same listing to be pushed again on the next run.
  writeState({
    sentJobs: [...new Set([...state.sentJobs, ...jobs.map((j) => j.id)])].slice(-MAX_TRACKED),
    sentArticles: [...new Set([...state.sentArticles, ...articles.map((a) => a.id)])].slice(-MAX_TRACKED),
    lastRunAt: new Date().toISOString(),
  });

  return {
    ok: true,
    subscribers: subscribers.length,
    delivered,
    failed,
    newJobs: jobs.length,
    newArticles: articles.length,
  };
}

export function broadcastMessagePreview(origin?: string): string {
  return escapeHtml(siteBase(origin));
}
