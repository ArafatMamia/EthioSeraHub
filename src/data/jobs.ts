export type Job = {
  id: string;
  title: string;
  organization: string;
  logo?: string;
  category: string;
  location: string;
  region: string;
  description?: string;
  employmentType: string;
  experience: string;
  education: string;
  salary?: string;
  deadline: string;
  published: string;
  language: string;
  arrangement: string;
  skills: string[];
  responsibilities: string[];
  requirements: string[];
  applicationLink: string;
  source: string;
  verified: boolean;
  trending?: boolean;
  /** Where this listing originated. */
  listingOrigin?: "submitted" | "aggregated";
  /** Whether the hiring employer has been verified (never assumed without evidence). */
  employerVerified?: boolean;
  /** Moderation state for directly submitted listings. */
  moderationStatus?: "pending" | "approved" | "rejected";
};

/** Short teaser used on cards: the full description if present, else the first responsibility. */
export function jobSummary(job: Job): string {
  if (job.description) return job.description;
  return (job.responsibilities && job.responsibilities[0]) || "";
}

/**
 * Countdown to a deadline as days plus a live clock: "2d 05:12:33" or
 * "05:12:33" when less than a day remains. Returns "" for missing or
 * unparseable deadlines, and "Deadline passed" once it is gone.
 */
export function countdownLabel(deadline: string, now: number = Date.now()): string {
  if (!deadline) return "";
  const target = new Date(deadline).getTime();
  if (isNaN(target)) return "";
  const diff = target - now;
  if (diff <= 0) return "Deadline passed";
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000) % 24;
  const minutes = Math.floor(diff / 60000) % 60;
  const seconds = Math.floor(diff / 1000) % 60;
  const clock = [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
  return days > 0 ? `${days}d ${clock}` : clock;
}

/** Names of the aggregation feeds/channels we ingest from. These are sources,
 * never employers, so they must not be shown as the hiring company. */
const FEED_NAMES = new Set([
  "ethiojobs", "ethiojobsofficial", "ethiojobsvacancy", "hahujobs", "fanajobs",
  "elelanajobs", "geezjobs", "geezjobsethiopia", "harmeejobs", "effoyjobs",
  "etcareers", "etcareersjobs", "informationnegari", "addiszemenvacancy",
  "srafelagi", "tikvahethiopia", "afriwork", "afriworkfreelanceethiopia",
  "freelanceethiopia", "ethioserahub", "jobs", "multi",
  "ethiojobvacancy", "ethiojobshub", "ethiojobshubs", "ngojobsvacancy",
  "ngojobsandvacancy", "hawassajobs", "abayjobs", "embassyngojobs",
]);

const normName = (s: string) => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/**
 * The employer (who is hiring), or "" when the listing never names one.
 * Feed names that were captured as the organization are rejected here.
 */
export function jobEmployer(job: Job): string {
  const org = (job.organization || "").trim();
  if (!org) return "";
  const o = normName(org);
  if (!o) return "";
  if (FEED_NAMES.has(o)) return "";
  if (/vacanc/i.test(org)) return "";
  // A source that is a feed/domain rather than a company name can be duplicated
  // into the organization field by older imports.
  const rawSource = (job.source || "").trim();
  if (rawSource.includes(".") && o === normName(rawSource.split(".")[0])) return "";
  return org;
}

/** Readable label for where the listing was collected from (a channel, board or site). */
export function jobSourceLabel(job: Job): string {
  const raw = (job.source || "").trim();
  if (!raw) return "";
  const host = raw.replace(/^https?:\/\//, "").replace(/^www\./i, "");
  const domain = host.match(/^([a-z0-9-]+)\.(com|net|org|io|et|co|info)$/i);
  if (domain) {
    const word = domain[1].replace(/-/g, " ");
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
  return raw;
}

export const JOB_CATEGORIES = [
  "Accounting and Finance",
  "Administration and HR",
  "Engineering and Construction",
  "Information Technology",
  "Healthcare and Medical",
  "Education and Training",
  "Banking and Insurance",
  "Sales and Marketing",
  "Customer Service",
  "Logistics and Supply Chain",
  "Agriculture",
  "Manufacturing",
  "Development and NGO",
  "Legal and Compliance",
  "Management and Leadership",
  "Hospitality and Tourism",
  "Remote and Freelance",
];

export const REGIONS = [
  "Addis Ababa",
  "Oromia",
  "Amhara",
  "Tigray",
  "SNNPR",
  "Somali",
  "Afar",
  "Benishangul-Gumuz",
  "Gambella",
  "Harari",
  "Dire Dawa",
];

