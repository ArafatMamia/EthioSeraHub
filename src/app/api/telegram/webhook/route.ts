import { NextResponse } from "next/server";
import { appendPosts, postFromMessage } from "@/lib/telegram/inbox";
import { handlePrivateMessage } from "@/lib/telegram/commands";
import { botConfigured, botEnvPresence, tgApi } from "@/lib/telegram/api";
import { subscriberCount } from "@/lib/telegram/subscribers";
import { rememberGroupChat } from "@/lib/telegram/group";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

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
