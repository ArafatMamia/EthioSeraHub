import { escapeHtml, sendMessage } from "./api";
import { activeJobs, getArticles, getJobs } from "@/lib/store";
import { countdownLabel, jobEmployer, jobSummary, jobSourceLabel, type Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import { deactivateSubscriber, subscriberCount, upsertSubscriber } from "./subscribers";
import { rememberGroupChat } from "./group";

/** Public origin used inside bot links. */
export function siteBase(origin?: string): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (configured) return configured;
  const cleanOrigin = (origin || "").trim().replace(/\/+$/, "");
  // Local dev links are useless in Telegram; always fall back to the live site.
  if (cleanOrigin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\)|$)/i.test(cleanOrigin)) return cleanOrigin;
  return "https://ethiosera.hulumhub.com.et";
}

export function formatJobLines(jobs: Job[], base: string, count = 6): string {
  return jobs
    .slice(0, count)
    .map((job, i) => {
      const employer = jobEmployer(job) || "Employer not stated";
      const meta = [employer, job.location].filter(Boolean).join(" · ");
      const left = countdownLabel(job.deadline);
      const lines = [`<b>${i + 1}. ${escapeHtml(job.title)}</b>`, escapeHtml(meta)];
      const summary = jobSummary(job);
      if (summary) lines.push(escapeHtml(summary.slice(0, 200)));
      const details: string[] = [];
      if (job.salary) details.push(`Salary: ${job.salary}`);
      if (job.deadline) details.push(`Deadline: ${job.deadline}`);
      const src = jobSourceLabel(job);
      if (src) details.push(`Source: ${src}`);
      if (details.length) lines.push(details.map((d) => escapeHtml(d)).join(" · "));
      if (left && left !== "Deadline passed") lines.push(`⏳ ${left} left`);
      lines.push(`<a href="${base}/jobs/${encodeURIComponent(job.id)}">View details</a>`);
      return lines.join("\n");
    })
    .join("\n\n");
}

export function formatArticleLines(articles: Article[], base: string, count = 4): string {
  return articles
    .slice(0, count)
    .map((a, i) => {
      const lines = [`<b>${i + 1}. ${escapeHtml(a.headline)}</b>`, escapeHtml(a.publisher)];
      const link = /^https?:\/\//i.test(a.link) ? a.link : `${base}/news/${encodeURIComponent(a.id)}`;
      lines.push(`<a href="${escapeHtml(link)}">Read more</a>`);
      return lines.join("\n");
    })
    .join("\n\n");
}

function helpText(base: string): string {
  return [
    "🤖 <b>EthioSeraHub bot</b>",
    "Ethiopian jobs and news, aggregated from real sources.",
    "",
    "/jobs — latest vacancies",
    "/news — latest headlines",
    "/stop — pause notifications",
    "/start — subscribe again",
    "",
    `<a href="${base}/jobs">Browse all jobs</a> · <a href="${base}/news">All news</a>`,
  ].join("\n");
}

function welcomeText(base: string): string {
  return [
    "👋 <b>Welcome to EthioSeraHub</b>",
    "Ethiopian jobs and news in one place — every listing links to its original source.",
    "",
    "You are subscribed to new-post notifications. Send /stop at any time to pause them.",
    "",
    "/jobs — latest vacancies",
    "/news — latest headlines",
    "",
    `<a href="${base}/jobs">Open EthioSeraHub</a>`,
  ].join("\n");
}

/** Handles a private chat message: /start, /jobs, /news, /stop, /help. */
export async function handlePrivateMessage(msg: any, origin?: string): Promise<void> {
  const chatId = Number(msg?.chat?.id);
  if (!chatId) return;

  // Linking helper: forwarding any message from the private group to the bot
  // records that group's id (works even if the bot never saw the join event).
  const forwarded = msg?.forward_from_chat || msg?.forward_origin?.chat;
  if (forwarded && (forwarded.type === "group" || forwarded.type === "supergroup")) {
    rememberGroupChat(forwarded.id, forwarded.title);
    await sendMessage(
      chatId,
      `✅ Linked the group “${escapeHtml(forwarded.title || "EthioSeraHub")}”. Job submissions from the website will now be posted there.`,
    );
    return;
  }

  const base = siteBase(origin);
  const raw = (msg?.text || "").trim();
  const command = raw.split(/\s+/)[0].toLowerCase().replace(/@\w+$/, "");

  switch (command) {
    case "/start": {
      upsertSubscriber(msg.from, chatId);
      await sendMessage(chatId, welcomeText(base), {
        reply_markup: {
          inline_keyboard: [[{ text: "Browse latest jobs", url: `${base}/jobs` }]],
        },
      });
      return;
    }
    case "/jobs": {
      const jobs = activeJobs(getJobs()).slice(0, 6);
      if (!jobs.length) {
        await sendMessage(chatId, `No live listings right now. Check <a href="${base}/jobs">EthioSeraHub</a> shortly.`);
        return;
      }
      await sendMessage(chatId, `<b>Latest jobs</b>\n\n${formatJobLines(jobs, base, 6)}`);
      return;
    }
    case "/news": {
      const articles = getArticles().slice(0, 4);
      if (!articles.length) {
        await sendMessage(chatId, `No headlines right now. Check <a href="${base}/news">EthioSeraHub</a> shortly.`);
        return;
      }
      await sendMessage(chatId, `<b>Latest news</b>\n\n${formatArticleLines(articles, base, 4)}`);
      return;
    }
    case "/stop": {
      const stopped = deactivateSubscriber(chatId);
      await sendMessage(
        chatId,
        stopped
          ? "🔕 Notifications paused. Send /start whenever you want them back — /jobs and /news still work."
          : "You are not subscribed yet. Send /start to subscribe.",
      );
      return;
    }
    case "/help":
    case "/commands": {
      await sendMessage(chatId, helpText(base));
      return;
    }
    case "/stats": {
      await sendMessage(chatId, `📊 ${getJobs().length} listings · ${getArticles().length} headlines · ${subscriberCount()} subscribers`);
      return;
    }
    default: {
      await sendMessage(chatId, `I did not understand that.\n\n${helpText(base)}`);
    }
  }
}
