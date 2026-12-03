import { enabledSources } from "@/lib/sources";
import { manualAdapter } from "./adapters/manual";
import { rssAdapter } from "./adapters/rss";
import { telegramAdapter } from "./adapters/telegram";
import { telegramWebAdapter } from "./adapters/telegramweb";
import { telegramGroupAdapter } from "./adapters/telegramgroup";
import { dedupJobs, dedupArticles } from "./dedup";
import { getJobs, saveJobs, getArticles, saveArticles, activeJobs, sanitizeText } from "@/lib/store";
import { syncBotInbox, removePosts } from "@/lib/telegram/inbox";
import { submissionExists } from "@/lib/telegram/submissions";
import { groupChatId } from "@/lib/telegram/group";
import { condenseHeadline, isPromotional, presentSummary } from "@/lib/news-quality";
import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import type { SourceConfig } from "./types";

const ADAPTERS: Record<string, any> = {
  manual: manualAdapter,
  rss: rssAdapter,
  telegram: telegramAdapter,
  "telegram-web": telegramWebAdapter,
  "telegram-group": telegramGroupAdapter,
};

function adapterFor(kind: string) {
  return ADAPTERS[kind];
}

type Window = { min: number; max: number; ids: number[] };

/** Message id embedded in a Telegram job id (`<source>-tw-<id>`) or in a saved
 * submission (`tg-jobs-submissions-<id>`). */
function messageIdFromJobId(id: string): number | null {
  const m = /-tw-(\d+)$/.exec(id) || /^tg-jobs-submissions-(\d+)$/.exec(id);
  return m ? Number(m[1]) : null;
}

export type AggregationResult = {
  jobs: number;
  articles: number;
  removedExpired: number;
  removedDeleted: number;
  errors: { source: string; error: string }[];
};

const running = new Map<string, Promise<AggregationResult>>();

export function runAggregation(pillar?: "jobs" | "news", origin?: string): Promise<AggregationResult> {
  // Jobs and news write different files, so they may run at the same time.
  // A shared lock used to make the 10-minute news tick return the 60-second
  // jobs run and never fetch news at all.
  const key = pillar || "all";

  if (key === "all") {
    const pending = [...running.values()];
    if (pending.length) {
      return Promise.all(pending).then(() => runAggregation(undefined, origin));
    }
  } else {
    // A full run already covers both pillars.
    const all = running.get("all");
    if (all) return all;
  }

  const current = running.get(key);
  if (current) return current;

  const promise = runAggregationOnce(pillar, origin).finally(() => {
    running.delete(key);
  });
  running.set(key, promise);
  return promise;
}

async function runAggregationOnce(pillar?: "jobs" | "news", origin?: string): Promise<AggregationResult> {
  // Bot updates first: channel posts land in the inbox the adapters read, and
  // private commands are answered with links back to this origin.
  await syncBotInbox(origin);

  // Srafelagi is itself a jobs aggregator; fetching it last lets direct
  // sources win dedup when the same vacancy appears in several places.
  const sources = enabledSources(pillar).sort(
    (a, b) => Number(a.id === "rss-jobs-srafelagi") - Number(b.id === "rss-jobs-srafelagi"),
  );
  const existing = [...getJobs()];
  const existingIds = new Set(existing.map((j) => j.id));
  const fetched: Job[] = [];
  const windows = new Map<string, { name: string; win: Window }>();
  const allArticles: Article[] = [...getArticles()];
  const errors: { source: string; error: string }[] = [];

  for (const src of sources) {
    const adapter = adapterFor(src.kind);
    if (!adapter) continue;
    try {
      const res = await adapter.fetch(src);
      if (res.window) windows.set(src.id, { name: src.name, win: res.window });
      if (res.jobs) {
        for (const rj of res.jobs) {
          const job: Job = {
            id: rj.id || `${src.id}-${Date.now()}`,
            title: sanitizeText(rj.title || "Untitled"),
            organization: sanitizeText(rj.organization || ""),
            description: rj.description ? sanitizeText(rj.description) : undefined,
            category: rj.category || "Information Technology",
            location: rj.location || "",
            region: rj.region || "",
            employmentType: rj.employmentType || "Full-time",
            experience: rj.experience || "",
            education: rj.education || "",
            salary: rj.salary,
            deadline: rj.deadline || "",
            published: rj.published || new Date().toISOString().slice(0, 10),
            language: rj.language || "English",
            arrangement: rj.arrangement || "On-site",
            skills: rj.skills || [],
            responsibilities: rj.responsibilities || [],
            requirements: rj.requirements || [],
            applicationLink: rj.applicationLink || "",
            source: rj.source || src.name,
            verified: rj.verified ?? src.verified,
            trending: rj.trending,
          };
          fetched.push(job);
        }
      }
      if (res.articles) {
        for (const ra of res.articles) {
          const headline = condenseHeadline(sanitizeText(ra.headline || ""));
          // Adverts, channel notices and one-word teasers must not reach the feed.
          if (isPromotional(headline, ra.summary || "")) continue;
          const article: Article = {
            id: ra.id || `${src.id}-${Date.now()}`,
            headline,
            summary: presentSummary(headline, sanitizeText(ra.summary || "")),
            publisher: sanitizeText(ra.publisher || src.name),
            author: ra.author,
            category: ra.category || "Ethiopian News",
            language: ra.language || "English",
            published: ra.published || new Date().toISOString().slice(0, 10),
            image: ra.image,
            link: ra.link || "",
            trending: ra.trending,
            topStory: ra.topStory,
            region: ra.region,
          };
          allArticles.push(article);
        }
      }
    } catch (e: any) {
      errors.push({ source: src.id, error: e?.message || String(e) });
    }
  }

  // Existing entries first: a stored structured submission must keep priority
  // over its re-parsed copy from the inbox.
  let merged = dedupJobs([...existing, ...fetched]);
  const beforePrune = merged.length;

  // A Telegram post that was deleted is absent from the fresh window. Jobs
  // inside that window whose message no longer exists are dropped; older jobs
  // outside the fetched window are left alone (they merely scrolled off).
  for (const [sourceId, { name, win }] of windows) {
    const ids = new Set(win.ids);
    merged = merged.filter((j) => {
      if (j.source !== name && !j.id.startsWith(`${sourceId}-`)) return true;
      const mid = messageIdFromJobId(j.id);
      if (mid == null) return true;
      if (mid < win.min || mid > win.max) return true;
      return ids.has(mid);
    });
  }

  // Telegram does not send deletion updates, so probe saved submissions. The
  // mirrored inbox post is removed too, otherwise it would be re-ingested.
  const submissionIds = merged
    .filter((j) => /^tg-jobs-submissions-\d+$/.test(j.id))
    .slice(0, 20)
    .map((j) => Number(j.id.replace("tg-jobs-submissions-", "")));
  if (submissionIds.length) {
    const chat = groupChatId();
    for (const mid of submissionIds) {
      if (await submissionExists(mid)) continue;
      removePosts(chat, [mid]);
      merged = merged.filter((j) => j.id !== `tg-jobs-submissions-${mid}` && !j.id.endsWith(`-tw-${mid}`));
    }
  }

  const removedDeleted = beforePrune - merged.length;

  // Newly discovered jobs are stacked on top; re-fetched ones keep their place.
  const ordered = [
    ...merged.filter((j) => !existingIds.has(j.id)),
    ...merged.filter((j) => existingIds.has(j.id)),
  ];

  const dedupedArticles = dedupArticles(allArticles);
  const liveJobs = activeJobs(ordered);
  saveJobs(liveJobs);
  saveArticles(dedupedArticles);

  return {
    jobs: liveJobs.length,
    articles: dedupedArticles.length,
    removedExpired: ordered.length - liveJobs.length,
    removedDeleted,
    errors,
  };
}
