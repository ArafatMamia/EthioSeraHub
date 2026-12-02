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

