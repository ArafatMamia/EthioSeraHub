import { NextResponse } from "next/server";
import { appendPosts, postFromMessage, type BotPost } from "@/lib/telegram/inbox";
import { handlePrivateMessage } from "@/lib/telegram/commands";
import { botConfigured, botEnvPresence, tgApi } from "@/lib/telegram/api";
import { subscriberCount } from "@/lib/telegram/subscribers";
import { rememberGroupChat } from "@/lib/telegram/group";
import { appendHostedJobs, hostedStorage } from "@/lib/hosted-store";
import { parseJob } from "@/lib/aggregator/adapters/telegramweb";
import type { SourceConfig } from "@/lib/aggregator/types";
import type { Job } from "@/data/jobs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HOSTED_SOURCE: SourceConfig = {
  id: "tg-hosted",
  kind: "telegram-group",
  name: "EthioSeraHub Telegram",
  pillar: "jobs",
  enabled: true,
  verified: true,
};

/**
 * A Telegram post as a listing. On Netlify there is no aggregation loop and no
 * writable disk, so the webhook both parses the post and stores it in Blobs;
 * the site then reads it through getAllJobs().
 */
function hostedJobFromPost(post: BotPost): Job | null {
  if (!post.text || post.text.trim().length < 20) return null;
  const now = new Date().toISOString();
  const raw = parseJob(post.text, HOSTED_SOURCE, 0, now, String(post.messageId), post.chat);
  const privateChat = /^-?\d+$/.test(post.chat);
  const link = raw.applicationLink || "";
  return {
    id: `tg-hosted-${post.chat}-${post.messageId}`,
    title: raw.title || post.text.slice(0, 80),
    organization: raw.organization || "",
    description: raw.description,
    category: raw.category || "Information Technology",
    location: raw.location || "",
    region: raw.region || "",
    employmentType: raw.employmentType || "Full-time",
    experience: raw.experience || "",
    education: raw.education || "",
    salary: raw.salary,
    deadline: raw.deadline || "",
    published: new Date(post.date * 1000).toISOString().slice(0, 10),
    language: raw.language || "English",
    arrangement: raw.arrangement || "On-site",
    skills: raw.skills || [],
    responsibilities: raw.responsibilities || [],
    requirements: raw.requirements || [],
    // A private group's t.me link is unreachable for visitors.
    applicationLink: privateChat && link.includes(`t.me/${post.chat}/`) ? "" : link,
    source: HOSTED_SOURCE.name,
    verified: true,
  };
}

/** Telegram sends the secret set at setWebhook time; without one, accept. */
function authorized(req: Request): boolean {
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  if (!secret) return true;
  return req.headers.get("x-telegram-bot-api-secret-token") === secret;
}

export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const update: any = await req.json().catch(() => null);
  if (!update) return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });

  const origin = new URL(req.url).origin;

  try {
    // Membership changes: learn the private group id when the bot is added or
    // promoted to admin, so /submit can post there.
    const membership = update.my_chat_member || update.chat_member;
    if (membership) {
      const chat = membership.chat;
      if (chat && (chat.type === "group" || chat.type === "supergroup")) {
        rememberGroupChat(chat.id, chat.title);
      }
      return NextResponse.json({ ok: true, group: Boolean(chat) });
    }

    // Channel posts the bot receives (it must be an admin of the channel):
    // buffered for the aggregator, which turns them into listings.
    const channelPost = update.channel_post || update.edited_channel_post;
    if (channelPost) {
      const post = postFromMessage(channelPost);
      if (post && (post.text || post.photo)) appendPosts([post]);
      if (post && hostedStorage()) {
        const job = hostedJobFromPost(post);
        if (job) await appendHostedJobs([job]);
      }
      return NextResponse.json({ ok: true, stored: Boolean(post) });
    }

    // Posts in the private EthioSeraHub group: buffer them for the aggregator
    // and remember the group id so /submit can post there.
    const message = update.message;
    if (message && (message.chat?.type === "group" || message.chat?.type === "supergroup")) {
      const post = postFromMessage(message);
      if (post && (post.text || post.photo)) {
        appendPosts([post]);
        rememberGroupChat(post.chat, post.chatTitle);
        if (hostedStorage()) {
          const job = hostedJobFromPost(post);
          if (job) await appendHostedJobs([job]);
        }
      }
      return NextResponse.json({ ok: true, stored: Boolean(post) });
    }

    // Private chats: /start, /jobs, /news, /stop, /help.
    if (message && (message.chat?.type === "private" || message.chat?.type === undefined)) {
      await handlePrivateMessage(message, origin);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true, ignored: true });
  } catch (e: any) {
    // Always answer 200 so Telegram does not retry a payload we cannot handle.
    return NextResponse.json({ ok: false, error: e?.message || "handler error" });
  }
}

/** Health/diagnostic view of the bot wiring (no secrets are returned). */
export async function GET() {
  const configured = botConfigured();
  let webhookUrl = "";
  let pending = 0;
  let lastError: string | null = null;
  if (configured) {
    try {
      const info = await tgApi<any>("getWebhookInfo");
      webhookUrl = info?.url || "";
      pending = info?.pending_update_count ?? 0;
      lastError = info?.last_error_message || null;
    } catch (e: any) {
      lastError = e?.message || "getWebhookInfo failed";
    }
  }
  return NextResponse.json({
    endpoint: "/api/telegram/webhook",
    configured,
    mode: botEnvPresence().mode,
    env: botEnvPresence(),
    webhookUrl,
    pendingUpdates: pending,
    lastError,
    subscribers: subscriberCount(),
    secretProtected: Boolean((process.env.TELEGRAM_WEBHOOK_SECRET || "").trim()),
  });
}
