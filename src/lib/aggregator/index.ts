import { SOURCES, enabledSources } from "@/lib/sources";
import { manualAdapter } from "./adapters/manual";
import { rssAdapter } from "./adapters/rss";
import { telegramAdapter } from "./adapters/telegram";
import { telegramWebAdapter } from "./adapters/telegramweb";
import { telegramGroupAdapter } from "./adapters/telegramgroup";
import { dedupJobs, dedupArticles } from "./dedup";
import { getJobs, saveJobs, getArticles, saveArticles, activeJobs, sanitizeText } from "@/lib/store";
import { syncBotInbox } from "@/lib/telegram/inbox";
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

export async function runAggregation(pillar?: "jobs" | "news", origin?: string) {
  // Bot updates first: channel posts land in the inbox the adapters read, and
  // private commands are answered with links back to this origin.
  await syncBotInbox(origin);

  // Srafelagi is itself a jobs aggregator; fetching it last lets direct
  // sources win dedup when the same vacancy appears in several places.
  const sources = enabledSources(pillar).sort(
    (a, b) => Number(a.id === "rss-jobs-srafelagi") - Number(b.id === "rss-jobs-srafelagi"),
  );
  const allJobs: Job[] = [...getJobs()];
  const allArticles: Article[] = [...getArticles()];
  const errors: { source: string; error: string }[] = [];

  for (const src of sources) {
    const adapter = adapterFor(src.kind);
    if (!adapter) continue;
    try {
      const res = await adapter.fetch(src);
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
          allJobs.push(job);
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

  const dedupedJobs = dedupJobs(allJobs);
  const dedupedArticles = dedupArticles(allArticles);
  // filter expired
  const liveJobs = activeJobs(dedupedJobs);
  saveJobs(liveJobs);
  saveArticles(dedupedArticles);

  return {
    jobs: liveJobs.length,
    articles: dedupedArticles.length,
    removedExpired: dedupedJobs.length - liveJobs.length,
    errors,
  };
}