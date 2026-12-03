import type { SourceConfig } from "@/lib/aggregator/types";

export const SOURCES: SourceConfig[] = [
  // Seed/demo sources — disabled (real sources only)
  { id: "seed-jobs", kind: "manual", name: "EthioSeraHub seed data", pillar: "jobs", enabled: false, verified: true },
  { id: "seed-news", kind: "manual", name: "EthioSeraHub seed data", pillar: "news", enabled: false, verified: true },
  // Example RSS job boards (configure real URLs)
  { id: "rss-jobs-1", kind: "rss", name: "Example jobs RSS", pillar: "jobs", url: "", enabled: false, verified: false },
  // Telegram job channels (public web, no token needed)
  { id: "tg-jobs-freelance", kind: "telegram-web", name: "Afriwork (Freelance Ethiopia)", pillar: "jobs", channel: "@freelance_ethio", enabled: true, verified: false },
  { id: "tg-jobs-effoy", kind: "telegram-web", name: "EffoyJobs", pillar: "jobs", channel: "@effoyjobs", enabled: true, verified: false },
  { id: "tg-jobs-harmee", kind: "telegram-web", name: "Harmeejobs", pillar: "jobs", channel: "@harmeejobs", enabled: true, verified: false },
  { id: "tg-jobs-ethiojobs", kind: "telegram-web", name: "Ethiojobs", pillar: "jobs", channel: "@ethiojobsofficial", enabled: true, verified: false },
  { id: "tg-jobs-fana", kind: "telegram-web", name: "Fanajobs", pillar: "jobs", channel: "@fanajobs", enabled: true, verified: false },
  { id: "tg-jobs-hahu", kind: "telegram-web", name: "HaHuJobs", pillar: "jobs", channel: "@hahujobs", enabled: true, verified: false },
  { id: "tg-jobs-info", kind: "telegram-web", name: "Information Negari", pillar: "jobs", channel: "@informationnegari", enabled: true, verified: false },
  { id: "tg-jobs-elelana", kind: "telegram-web", name: "Elelanajobs", pillar: "jobs", channel: "@elelanajobs", enabled: true, verified: false },
  { id: "tg-jobs-geez", kind: "telegram-web", name: "GeezJobs", pillar: "jobs", channel: "@geezjobs_ethiopia", enabled: true, verified: false },
  { id: "tg-jobs-etcareers", kind: "telegram-web", name: "EtCareers", pillar: "jobs", channel: "@etcareersjobs", enabled: true, verified: false },
  { id: "tg-jobs-addiszemen", kind: "telegram-web", name: "Addis Zemen Vacancy", pillar: "jobs", channel: "@addis_zemen_vacancy", enabled: true, verified: false },
  { id: "tg-jobs-ethiojobsvacancy", kind: "telegram-web", name: "Ethiojobs Vacancy", pillar: "jobs", channel: "@ethiopiansjob", enabled: true, verified: false },
  { id: "tg-jobs-ethiojobvacancy", kind: "telegram-web", name: "Ethio Job Vacancy", pillar: "jobs", channel: "@ethio_job_vacancy1", enabled: true, verified: true },
  { id: "tg-jobs-embassyngo", kind: "telegram-web", name: "Embassy & NGO Jobs", pillar: "jobs", channel: "@jobs_in_ethio", enabled: true, verified: true },
  { id: "tg-jobs-ethiohubshubs", kind: "telegram-web", name: "Ethio Jobs Hub", pillar: "jobs", channel: "@Ethiojobshubs", enabled: true, verified: true },
  { id: "tg-jobs-ngovacancy", kind: "telegram-web", name: "NGO Jobs + Vacancy", pillar: "jobs", channel: "@vacancy3", enabled: true, verified: true },
  { id: "tg-jobs-hawassa", kind: "telegram-web", name: "Hawassa Jobs", pillar: "jobs", channel: "@hawassajobs", enabled: true, verified: true },
  { id: "tg-jobs-abay", kind: "telegram-web", name: "Abay Jobs", pillar: "jobs", channel: "@abayjobscom", enabled: true, verified: true },
  { id: "tg-jobs-mols", kind: "telegram-web", name: "Ministry of Labor and Skills", pillar: "jobs", channel: "@fdre_molsofficial", enabled: true, verified: true },
  { id: "tg-jobs-melat", kind: "telegram-web", name: "Melat Nigussie", pillar: "jobs", channel: "@melat_nigussie_16", enabled: true, verified: false },
  // Private review group: user submissions from /submit are posted here and read back.
  { id: "tg-jobs-submissions", kind: "telegram-group", name: "EthioSeraHub Submissions", pillar: "jobs", channel: "@ethioserahub", enabled: true, verified: true },
  { id: "tg-news-tikvah", kind: "telegram-web", name: "Tikvah Ethiopia (Telegram)", pillar: "news", channel: "@tikvahethiopia", enabled: true, verified: false },
  // Ethiopian news Telegram channels
  { id: "tg-news-fana", kind: "telegram-web", name: "Fana Television", pillar: "news", channel: "@fanatelevision", enabled: true, verified: false },
  { id: "tg-news-ena", kind: "telegram-web", name: "Ethiopian News Agency", pillar: "news", channel: "@EthiopianNewsA", enabled: true, verified: false },
  { id: "tg-news-ethpress", kind: "telegram-web", name: "Ethiopian Press Agency", pillar: "news", channel: "@ethpress", enabled: true, verified: false },
  { id: "tg-news-obn", kind: "telegram-web", name: "OBN", pillar: "news", channel: "@OBN_VoiceOfthepeople", enabled: true, verified: false },
  { id: "tg-news-tikvahmag", kind: "telegram-web", name: "Tikvah Magazine", pillar: "news", channel: "@tikvahethmagazine", enabled: true, verified: false },
  { id: "tg-news-merja", kind: "telegram-web", name: "Ethio-Mereja", pillar: "news", channel: "@ethio_mereja", enabled: true, verified: false },
  { id: "tg-news-qubee", kind: "telegram-web", name: "Qubee Media", pillar: "news", channel: "@Qubee_Media_Official", enabled: true, verified: false },
  { id: "tg-news-brook", kind: "telegram-web", name: "Brook News", pillar: "news", channel: "@brook_news_ethiopia", enabled: true, verified: false },
  { id: "tg-news-mediahaqaa", kind: "telegram-web", name: "Media Haqaa", pillar: "news", channel: "@mediahaqaa", enabled: true, verified: false },
  // Ethiopian news RSS feeds (verified)
  { id: "rss-news-addisfortune", kind: "rss", name: "Addis Fortune", pillar: "news", url: "https://addisfortune.news/feed/", enabled: true, verified: true },
  { id: "rss-news-fana", kind: "rss", name: "Fana Broadcasting", pillar: "news", url: "https://fana.com/feed/", enabled: true, verified: true },
  { id: "rss-news-capital", kind: "rss", name: "Capital Ethiopia", pillar: "news", url: "https://www.capitalethiopia.com/feed/", enabled: true, verified: true },
  { id: "rss-news-monitor", kind: "rss", name: "Ethiopian Monitor", pillar: "news", url: "https://www.ethiopianmonitor.com/feed/", enabled: true, verified: true },
  { id: "rss-news-ebr", kind: "rss", name: "Ethiopian Business Review", pillar: "news", url: "https://www.ethiopianbusinessreview.net/feed/", enabled: true, verified: true },
  { id: "rss-news-addisinsight", kind: "rss", name: "Addis Insight", pillar: "news", url: "https://www.addisinsight.net/feed/", enabled: true, verified: true },
  { id: "rss-news-ethiopiaobserver", kind: "rss", name: "Ethiopia Observer", pillar: "news", url: "https://ethiopiaobserver.com/feed/", enabled: true, verified: true },
  // Example RSS news feeds
  { id: "rss-news-1", kind: "rss", name: "Example news RSS", pillar: "news", url: "", enabled: false, verified: false },
  // Srafelagi is itself a job aggregator: it is listed and fetched last so the
  // original sources win when the same vacancy appears in several places.
  { id: "rss-jobs-srafelagi", kind: "rss", name: "Srafelagi", pillar: "jobs", url: "https://srafelagi.com/feed/", enabled: true, verified: true },
];

export function enabledSources(pillar?: "jobs" | "news"): SourceConfig[] {
  return SOURCES.filter((s) => s.enabled && (!pillar || s.pillar === pillar));
}