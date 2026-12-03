import fs from "node:fs";
import path from "node:path";
import { botConfigured, botMode, tgApi } from "./api";
import { handlePrivateMessage } from "./commands";
import { rememberGroupChat } from "./group";

/** A channel post as the bot sees it, flattened for storage. */
export type BotPost = {
  /** "@username" when the channel is public, otherwise the numeric chat id. */
  chat: string;
  chatTitle?: string;
  messageId: number;
  /** Unix seconds, as Telegram sends it. */
  date: number;
  text: string;
  /** file_id of the largest photo in the post, if any. */
  photo?: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const INBOX_FILE = path.join(DATA_DIR, "bot-inbox.json");
const STATE_FILE = path.join(DATA_DIR, "bot-state.json");
const MAX_POSTS = 400;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, value: unknown) {
  try {
    ensureDir();
    fs.writeFileSync(file, JSON.stringify(value, null, 2), "utf8");
  } catch {
    /* storage is best-effort; ingestion falls back to the public channel page */
  }
}

function isoDate(unixSeconds: number): string {
  const d = new Date(unixSeconds * 1000);
  return isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

export function postFromMessage(msg: any): BotPost | null {
  if (!msg) return null;
  const chat = msg.chat?.username
    ? `@${String(msg.chat.username).toLowerCase()}`
    : msg.chat?.id !== undefined
      ? String(msg.chat.id)
      : "";
  if (!chat) return null;
  const photos = Array.isArray(msg.photo) ? msg.photo : [];
  // Telegram lists photo sizes smallest-first; the last one is the largest.
  const photo = photos.length ? photos[photos.length - 1]?.file_id : undefined;
  const text = (msg.text || msg.caption || "").toString();
  return {
    chat,
    chatTitle: msg.chat?.title || undefined,
    messageId: Number(msg.message_id) || 0,
    date: Number(msg.date) || Math.floor(Date.now() / 1000),
    text,
    photo: photo || undefined,
  };
}

export function readInbox(): BotPost[] {
  const posts = readJson<BotPost[]>(INBOX_FILE, []);
  return Array.isArray(posts) ? posts : [];
}

export function appendPosts(posts: BotPost[]) {
  const incoming = posts.filter((p) => p && p.messageId && (p.text || p.photo));
  if (!incoming.length) return;
  const existing = readInbox();
  const seen = new Set(existing.map((p) => `${p.chat}:${p.messageId}`));
  const merged = [...existing];
  for (const post of incoming) {
    const key = `${post.chat}:${post.messageId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(post);
  }
  merged.sort((a, b) => a.date - b.date);
  writeJson(INBOX_FILE, merged.slice(-MAX_POSTS));
}

/** Replaces a mirrored post with its edited version (Telegram sends an edited
 * update instead of a new one, so appendPosts would keep the stale text). */
export function upsertPosts(posts: BotPost[]) {
  const incoming = posts.filter((p) => p && p.messageId && (p.text || p.photo));
  if (!incoming.length) return;
  const merged = [...readInbox()];
  for (const post of incoming) {
    const at = merged.findIndex((p) => p.chat === post.chat && p.messageId === post.messageId);
    if (at >= 0) merged[at] = post;
    else merged.push(post);
  }
  merged.sort((a, b) => a.date - b.date);
  writeJson(INBOX_FILE, merged.slice(-MAX_POSTS));
}

/** Drop mirrored posts for messages deleted in Telegram, so the aggregator
 * does not re-ingest them on the next run. */
export function removePosts(chat: string, messageIds: number[]): void {
  const target = String(chat || "").trim();
  if (!target || !messageIds.length) return;
  const ids = new Set(messageIds.map(Number));
  const posts = readInbox();
  const kept = posts.filter((p) => !(p.chat === target && ids.has(p.messageId)));
  if (kept.length !== posts.length) writeJson(INBOX_FILE, kept);
}

/** Posts for one channel, newest first. */
export function postsForChannel(channel: string, limit = 40): BotPost[] {
  const target = (channel || "").replace(/^@/, "").toLowerCase();
  if (!target) return [];
  return readInbox()
    .filter((p) => p.chat === `@${target}` || p.chat === target)
    .sort((a, b) => b.date - a.date)
    .slice(0, limit);
}

/** Telegram refuses getUpdates while a webhook is set, so polling stays out of
 * webhook mode. The sync is cached briefly: one aggregation run touches 20+
 * sources and must not poll 20+ times. */
let lastSync = 0;
let inflight: Promise<void> | null = null;
const SYNC_INTERVAL_MS = 20000;

export async function syncBotInbox(origin?: string): Promise<void> {
  if (!botConfigured() || botMode() === "webhook") return;
  if (inflight) return inflight;
  if (Date.now() - lastSync < SYNC_INTERVAL_MS) return;
  inflight = (async () => {
    try {
      const state = readJson<{ lastUpdateId?: number }>(STATE_FILE, {});
      const offset = state.lastUpdateId ? state.lastUpdateId + 1 : 0;
      const updates = await tgApi<any[]>("getUpdates", {
        offset,
        limit: 100,
        timeout: 0,
        // "message" carries the private /start and /jobs conversations; without
        // it polling mode would never answer the bot's users.
        allowed_updates: [
          "channel_post",
          "edited_channel_post",
          "message",
          // Capture the private group when the bot is added or made admin.
          "my_chat_member",
          "chat_member",
        ],
      });
      if (Array.isArray(updates) && updates.length) {
        const posts = updates
          .map((u) => u.channel_post || u.edited_channel_post)
          .map((m) => postFromMessage(m))
          .filter((p): p is BotPost => Boolean(p));
        if (posts.length) appendPosts(posts);

        // Remember a group as soon as the bot joins or is promoted there, so
        // /submit can post to it even before anyone sends a message.
        const membership = updates
          .map((u) => u.my_chat_member || u.chat_member)
          .filter(Boolean);
        for (const m of membership) {
          const chat = m.chat;
          if (chat && (chat.type === "group" || chat.type === "supergroup")) {
            rememberGroupChat(chat.id, chat.title);
          }
        }

        const allMessages = updates.map((u) => u.message).filter(Boolean);

        // Posts made directly in the private EthioSeraHub group are captured
        // here so they render on the site without waiting for /submit.
        const groupMessages = allMessages.filter(
          (m) => m.chat?.type === "group" || m.chat?.type === "supergroup",
        );
        if (groupMessages.length) {
          const groupPosts = groupMessages
            .map((m) => postFromMessage(m))
            .filter((p): p is BotPost => Boolean(p));
          if (groupPosts.length) {
            appendPosts(groupPosts);
            const last = groupPosts[groupPosts.length - 1];
            rememberGroupChat(last.chat, last.chatTitle);
          }
        }

        const messages = allMessages.filter((m) => m.chat?.type === "private");
        for (const message of messages) {
          try {
            await handlePrivateMessage(message, origin);
          } catch {
            // One broken command must not block channel ingestion.
          }
        }

        writeJson(STATE_FILE, { lastUpdateId: Math.max(...updates.map((u) => Number(u.update_id) || 0)) });
      }
      lastSync = Date.now();
    } catch {
      // A webhook may be active, or the token/network is unavailable; the public
      // channel page stays the fallback source.
      lastSync = Date.now();
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function botPostDate(post: BotPost): string {
  return isoDate(post.date);
}
