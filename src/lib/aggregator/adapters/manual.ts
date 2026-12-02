import type { SourceAdapter, SourceConfig } from "../types";
import { jobs as seedJobs } from "@/data/jobs";
import { articles as seedArticles } from "@/data/news";

export const manualAdapter: SourceAdapter = {
  async fetch(source: SourceConfig) {
    const now = new Date().toISOString();
    if (source.pillar === "jobs") {
      return { jobs: seedJobs.map((j) => ({ ...j, sourceId: source.id, fetchedAt: now })) };
    }
    return { articles: seedArticles.map((a) => ({ ...a, sourceId: source.id, fetchedAt: now })) };
  },
};