import { countdownLabel } from "./jobs";

export type TenderCategory =
  | "Tender"
  | "Grant"
  | "Investment Incentive"
  | "Government Bid"
  | "Call for Applications";

export type Tender = {
  id: string;
  title: string;
  issuer: string;
  category: TenderCategory;
  sector: string;
  region: string;
  budget?: string;
  currency?: string;
  deadline: string;
  published: string;
  description?: string;
  eligibility?: string[];
  requirements?: string[];
  applicationLink: string;
  source: string;
  verified: boolean;
  listingOrigin?: "submitted" | "aggregated";
  moderationStatus?: "pending" | "approved" | "rejected";
  featured?: boolean;
};

export function tenderSummary(t: Tender): string {
  if (t.description) return t.description;
  return (t.requirements && t.requirements[0]) || "";
}

export { countdownLabel };

export const TENDER_CATEGORIES: TenderCategory[] = [
  "Tender",
  "Grant",
  "Investment Incentive",
  "Government Bid",
  "Call for Applications",
];

export const TENDER_SECTORS = [
  "Construction & Infrastructure",
  "IT & Digital",
  "Health & Pharma",
  "Agriculture & Agribusiness",
  "Energy & Mining",
  "Education & Training",
  "Finance & Banking",
  "Logistics & Transport",
  "Consultancy & Advisory",
  "Manufacturing",
  "Development & NGO",
];

export const TENDER_REGIONS = [
  "Addis Ababa",
  "Oromia",
  "Amhara",
  "Tigray",
  "SNNPR",
  "Somali",
  "Afar",
  "Nationwide",
  "Diaspora / International",
];
