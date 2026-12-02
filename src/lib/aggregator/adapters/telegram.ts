import type { SourceAdapter, SourceConfig, RawJob, RawArticle } from "../types";
import { botConfigured } from "@/lib/telegram/api";
import { postsForChannel, syncBotInbox, botPostDate } from "@/lib/telegram/inbox";
import { articleFromBotPost, parseJob } from "./telegramweb";

/**
 * Channels the bot is an admin of. Posts arrive through the webhook (or polling
 * in development) and are turned into listings here; nothing is scraped, so the
 * text, dates and photos are the channel's own.
 *
 * Sources using `kind: "telegram"` need `channel: "@name"` and the bot added to
 * that channel as an administrator.
 */
export const telegramAdapter: SourceAdapter = {
  async fetch(source: SourceConfig) {
    if (!botConfigured()) return { jobs: [], articles: [] };
    await syncBotInbox();

    const channel = (source.channel || "").replace(/^@/, "");
    const posts = postsForChannel(channel, 40).filter((p) => p.text);
    if (!posts.length) return { jobs: [], articles: [] };

    const now = new Date().toISOString();

    if (source.pillar === "jobs") {
      const jobs: RawJob[] = posts.map((post, i) => {
        const job = parseJob(post.text, source, i, now, String(post.messageId), channel);
        job.published = botPostDate(post);
        return job;
      });
      return { jobs };
    }

    const articles: RawArticle[] = [];
    for (const post of posts.slice(0, 12)) {
      articles.push(await articleFromBotPost(post, source, now));
    }
    return { articles };
  },
};
