/** Thin wrapper around the Telegram Bot API. The token is read at call time so
 * the bot can be enabled/disabled without a rebuild. */

const API_BASE = "https://api.telegram.org";

export class TelegramError extends Error {}

export function botToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || "").trim();
}

export function botConfigured(): boolean {
  return botToken().length > 0;
}

/** Safe presence snapshot for logs and health checks. Never returns values. */
export function botEnvPresence() {
  return {
    token: botConfigured(),
    group: (process.env.TELEGRAM_GROUP_CHAT_ID || "").trim().length > 0,
    mode: botMode(),
    runtime: `node ${process.version}`,
    environment: process.env.NETLIFY ? "netlify" : process.env.NODE_ENV || "unknown",
  };
}

/** "webhook" in production (Telegram pushes updates), "polling" locally. */
export function botMode(): "webhook" | "polling" {
  return (process.env.TELEGRAM_BOT_MODE || "").trim().toLowerCase() === "webhook" ? "webhook" : "polling";
}

export async function tgApi<T = any>(
  method: string,
  params: Record<string, unknown> = {},
  timeoutMs = 15000,
): Promise<T> {
  const token = botToken();
  if (!token) throw new TelegramError("TELEGRAM_BOT_TOKEN not set");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetch(`${API_BASE}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: controller.signal,
      cache: "no-store",
    });
    const data: any = await res.json().catch(() => null);
    console.log(
      `[telegram] ${method} status=${res.status} ok=${Boolean(data?.ok)} ms=${Date.now() - started}` +
        (data?.description ? ` description=${String(data.description).slice(0, 120)}` : ""),
    );
    if (!res.ok || !data?.ok) {
      throw new TelegramError(data?.description || `Telegram ${method} failed: ${res.status}`);
    }
    return data.result as T;
  } finally {
    clearTimeout(timer);
  }
}

export function escapeHtml(s: string): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendMessage(
  chatId: number | string,
  text: string,
  extra: Record<string, unknown> = {},
): Promise<any> {
  return tgApi("sendMessage", {
    chat_id: chatId,
    text: text.slice(0, 4096),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    ...extra,
  });
}
