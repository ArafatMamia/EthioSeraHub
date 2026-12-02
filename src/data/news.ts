export type Article = {
  id: string;
  headline: string;
  summary: string;
  publisher: string;
  author?: string;
  category: string;
  language: string;
  published: string;
  image?: string;
  link: string;
  trending?: boolean;
  topStory?: boolean;
  region?: string;
};

export const NEWS_CATEGORIES = [
  "Ethiopian News",
  "Politics",
  "Economy and Business",
  "Technology",
  "Education",
  "Health",
  "Agriculture",
  "Sports",
  "Entertainment",
  "Science",
  "African News",
  "International News",
  "Government Announcements",
  "Environment",
  "Culture and Society",
];

export const articles: Article[] = [
  {
    id: "n1",
    headline: "Ethiopia launches new digital payment interoperability framework",
    summary: "The National Bank of Ethiopia announced a new framework to connect payment systems across banks and fintechs, aiming to boost financial inclusion.",
    publisher: "Addis Fortune",
    author: "Staff Reporter",
    category: "Economy and Business",
    language: "English",
    published: "2026-11-30",
    link: "https://example.com/news/n1",
    trending: true,
    topStory: true,
  },
  {
    id: "n2",
    headline: "Addis Ababa unveils expanded public transport plan",
    summary: "City officials outlined a plan to add new bus corridors and modernize the light rail network over the next three years.",
    publisher: "Fana Broadcasting",
    category: "Ethiopian News",
    language: "Amharic",
    published: "2026-11-29",
    link: "https://example.com/news/n2",
    trending: true,
  },
  {
    id: "n3",
    headline: "Ethiopian startups attract growing venture interest",
    summary: "A new report highlights increasing investment in Ethiopian tech startups, particularly in fintech and agritech sectors.",
    publisher: "Shega",
    category: "Technology",
    language: "English",
    published: "2026-11-28",
    link: "https://example.com/news/n3",
  },
  {
    id: "n4",
    headline: "Agricultural exports rise in first quarter",
    summary: "Coffee and oilseed exports posted strong growth, according to the Ministry of Trade and Regional Integration.",
    publisher: "Ethiopian News Agency",
    category: "Agriculture",
    language: "English",
    published: "2026-11-27",
    link: "https://example.com/news/n4",
  },
  {
    id: "n5",
    headline: "Ethiopia's health ministry rolls out new vaccination campaign",
    summary: "A nationwide campaign targets children under five in rural regions, with mobile clinics deployed.",
    publisher: "Walta Media",
    category: "Health",
    language: "Amharic",
    published: "2026-11-26",
    link: "https://example.com/news/n5",
  },
  {
    id: "n6",
    headline: "African Union summit focuses on continental trade",
    summary: "Leaders discussed accelerating the African Continental Free Trade Area implementation.",
    publisher: "Africanews",
    category: "African News",
    language: "English",
    published: "2026-11-25",
    link: "https://example.com/news/n6",
  },
  {
    id: "n7",
    headline: "Global tech giants expand AI research hubs",
    summary: "Several companies announced new AI research centers across emerging markets.",
    publisher: "Reuters",
    category: "International News",
    language: "English",
    published: "2026-11-24",
    link: "https://example.com/news/n7",
  },
  {
    id: "n8",
    headline: "Ethiopian athletes shine at international marathon",
    summary: "Runners from Ethiopia claimed top positions in a major international marathon event.",
    publisher: "Ethiopian Broadcasting Corporation",
    category: "Sports",
    language: "Amharic",
    published: "2026-11-23",
    link: "https://example.com/news/n8",
  },
];
