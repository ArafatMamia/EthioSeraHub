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

export const jobs: Job[] = [
  {
    id: "j1",
    title: "Senior Software Engineer",
    organization: "Ethio Telecom",
    category: "Information Technology",
    location: "Addis Ababa",
    region: "Addis Ababa",
    employmentType: "Full-time",
    experience: "Senior",
    education: "Bachelor's",
    salary: "Negotiable",
    deadline: "2026-12-20",
    published: "2026-11-28",
    language: "English",
    arrangement: "On-site",
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
    responsibilities: ["Design and build scalable web services", "Mentor junior engineers", "Collaborate with product teams"],
    requirements: ["5+ years experience", "Strong system design", "Team leadership"],
    applicationLink: "https://example.com/apply/j1",
    source: "ethiotelecom.et",
    verified: true,
    trending: true,
  },
  {
    id: "j2",
    title: "Monitoring and Evaluation Officer",
    organization: "UNICEF Ethiopia",
    category: "Development and NGO",
    location: "Addis Ababa",
    region: "Addis Ababa",
    employmentType: "Contract",
    experience: "Mid-level",
    education: "Master's",
    salary: "As per UN scale",
    deadline: "2026-12-15",
    published: "2026-11-27",
    language: "English",
    arrangement: "On-site",
    skills: ["M&E", "Data analysis", "Report writing"],
    responsibilities: ["Design M&E frameworks", "Track program indicators", "Produce reports"],
    requirements: ["3+ years M&E experience", "Master's in relevant field"],
    applicationLink: "https://example.com/apply/j2",
    source: "unicef.org",
    verified: true,
  },
  {
    id: "j3",
    title: "Accountant",
    organization: "Commercial Bank of Ethiopia",
    category: "Accounting and Finance",
    location: "Bahir Dar",
    region: "Amhara",
    employmentType: "Full-time",
    experience: "Junior",
    education: "Bachelor's",
    salary: "ETB 25,000 - 35,000",
    deadline: "2026-12-10",
    published: "2026-11-25",
    language: "English",
    arrangement: "On-site",
    skills: ["Accounting", "Excel", "Financial reporting"],
    responsibilities: ["Manage daily accounting", "Prepare financial statements"],
    requirements: ["2+ years experience", "ACCA/CPA preferred"],
    applicationLink: "https://example.com/apply/j3",
    source: "cbe.com.et",
    verified: true,
  },
  {
    id: "j4",
    title: "Field Agronomist",
    organization: "Ministry of Agriculture",
    category: "Agriculture",
    location: "Hawassa",
    region: "SNNPR",
    employmentType: "Full-time",
    experience: "Entry-level",
    education: "Bachelor's",
    deadline: "2026-12-05",
    published: "2026-11-24",
    language: "Amharic",
    arrangement: "On-site",
    skills: ["Agronomy", "Field research"],
    responsibilities: ["Support farmers", "Conduct field trials"],
    requirements: ["BSc in Agriculture", "Willingness to travel"],
    applicationLink: "https://example.com/apply/j4",
    source: "moa.gov.et",
    verified: false,
  },
  {
    id: "j5",
    title: "Junior Data Analyst (Remote)",
    organization: "RemoteTech Inc.",
    category: "Information Technology",
    location: "Remote",
    region: "Addis Ababa",
    employmentType: "Full-time",
    experience: "Junior",
    education: "Bachelor's",
    salary: "USD 1,200 - 1,800",
    deadline: "2026-12-30",
    published: "2026-11-29",
    language: "English",
    arrangement: "Remote",
    skills: ["SQL", "Python", "Tableau"],
    responsibilities: ["Analyze datasets", "Build dashboards"],
    requirements: ["1+ year experience", "Strong SQL"],
    applicationLink: "https://example.com/apply/j5",
    source: "remotetech.io",
    verified: true,
    trending: true,
  },
  {
    id: "j6",
    title: "HR Business Partner",
    organization: "Awash Bank",
    category: "Administration and HR",
    location: "Addis Ababa",
    region: "Addis Ababa",
    employmentType: "Full-time",
    experience: "Mid-level",
    education: "Bachelor's",
    deadline: "2026-12-12",
    published: "2026-11-26",
    language: "English",
    arrangement: "Hybrid",
    skills: ["HR", "Employee relations", "Recruitment"],
    responsibilities: ["Support business units", "Manage talent"],
    requirements: ["4+ years HR experience"],
    applicationLink: "https://example.com/apply/j6",
    source: "awashbank.com",
    verified: true,
  },
  {
    id: "j7",
    title: "Civil Engineer",
    organization: "Ethiopian Roads Authority",
    category: "Engineering and Construction",
    location: "Mekelle",
    region: "Tigray",
    employmentType: "Full-time",
    experience: "Mid-level",
    education: "Bachelor's",
    deadline: "2026-12-18",
    published: "2026-11-23",
    language: "English",
    arrangement: "On-site",
    skills: ["Civil engineering", "AutoCAD", "Project management"],
    responsibilities: ["Design road projects", "Supervise construction"],
    requirements: ["3+ years experience", "PE license"],
    applicationLink: "https://example.com/apply/j7",
    source: "era.gov.et",
    verified: true,
  },
  {
    id: "j8",
    title: "Nurse (ICU)",
    organization: "St. Paul's Hospital",
    category: "Healthcare and Medical",
    location: "Addis Ababa",
    region: "Addis Ababa",
    employmentType: "Full-time",
    experience: "Junior",
    education: "Diploma",
    deadline: "2026-12-08",
    published: "2026-11-22",
    language: "Amharic",
    arrangement: "On-site",
    skills: ["ICU care", "Patient monitoring"],
    responsibilities: ["Provide ICU care", "Monitor patients"],
    requirements: ["Nursing diploma", "ICU experience"],
    applicationLink: "https://example.com/apply/j8",
    source: "stpaulshospital.gov.et",
    verified: false,
  },
];
