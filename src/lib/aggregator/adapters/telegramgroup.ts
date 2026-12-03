import type { SourceAdapter, SourceConfig, RawJob } from "../types";
import { parseJob } from "./telegramweb";
import { postsForChannel, syncBotInbox, botPostDate } from "@/lib/telegram/inbox";
import { groupChatId } from "@/lib/telegram/group";
import { botConfigured } from "@/lib/telegram/api";

/**
 * Jobs submitted through /submit are posted to the private EthioSeraHub group.
 * The bot cannot receive its own messages, so submissions are also mirrored
 * into the inbox; posts made by people directly in the group arrive through
 * the webhook/poller. Both paths are read here as one source.
 */
export const telegramGroupAdapter: SourceAdapter = {
  async fetch(source: SourceConfig) {
    const chat = groupChatId();
    if (!chat || !botConfigured()) return {};

    await syncBotInbox();
    const posts = postsForChannel(chat, 80).filter((p) => p.text);
    if (!posts.length) return {};

    const postIds = posts.map((p) => p.messageId);
    const window = { min: Math.min(...postIds), max: Math.max(...postIds), ids: postIds };

    const now = new Date().toISOString();
    const privateGroup = /^-?\d+$/.test(chat);
    const jobs: RawJob[] = posts.map((p) => {
      const job = parseJob(p.text, source, 0, now, String(p.messageId), chat);
      job.published = botPostDate(p);
      // A private group's t.me link is not reachable by visitors; drop it
      // rather than showing a broken "Apply" button.
      if (privateGroup && job.applicationLink === `https://t.me/${chat}/${p.messageId}`) {
        job.applicationLink = "";
      }
      return job;
    });

    const seen = new Set<string>();
    const unique = jobs.filter((j) => {
      const key = (j.title || "").toLowerCase().slice(0, 60);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { jobs: unique.slice(0, 80), window };
  },
};
