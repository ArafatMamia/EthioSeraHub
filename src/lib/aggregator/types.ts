import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";

export type SourceKind = "rss" | "telegram" | "telegram-web" | "telegram-group" | "html" | "manual" | "api";

export type SourceConfig = {
  id: string;
  kind: SourceKind;
  name: string;
  pillar: "jobs" | "news";
  // for rss/api
  url?: string;
  // for telegram
  channel?: string; // @channel or channel id
  // for html scraping
  selectors?: { item: string; title: string; link: string; org?: string; deadline?: string };
  enabled: boolean;
  verified: boolean;
};

export type RawJob = Partial<Job> & { sourceId: string; fetchedAt: string };

export type RawArticle = Partial<Article> & { sourceId: string; fetchedAt: string };

export interface SourceAdapter {
  fetch(source: SourceConfig): Promise<SourceFetchResult>;
}

export type SourceFetchResult = {
  jobs?: RawJob[];
  articles?: RawArticle[];
  /** Message-id window this fetch covered, so deleted posts can be pruned. */
  window?: { min: number; max: number; ids: number[] };
};