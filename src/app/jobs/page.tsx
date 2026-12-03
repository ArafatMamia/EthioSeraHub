import Link from "next/link";
import { getAllJobs } from "@/lib/store";
import { jobEmployer, jobSourceLabel, jobSummary } from "@/data/jobs";
import JobsFilter from "./JobsFilter";
import SortSelect from "./SortSelect";
import PostJobTrigger from "@/components/PostJobTrigger";


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jobs in Ethiopia",
  description: "Browse verified job vacancies in Ethiopia from employers, UN agencies and Ethiopian Telegram channels, with source attribution and fee warnings.",
  alternates: { canonical: "/jobs" },
};

const PAGE_SIZE = 24;

type SearchParams = {
  page?: string;
  q?: string;
  location?: string;
  category?: string;
  source?: string;
  type?: string;
  sort?: string;
  deadline?: string;
};

function tally(values: (string | undefined)[]) {
  const counts = new Map<string, number>();
  for (const raw of values) {
    const value = (raw || "").trim();
    if (!value) continue;
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({ value, count }));
}

/** Rough monthly salary in ETB from strings like "45,000 ETB" or "35k". */
function salaryValue(salary?: string): number {
  const match = /(\d[\d,.]*)\s*(k)?/i.exec(salary || "");
  if (!match) return -1;
  const amount = parseFloat(match[1].replace(/,/g, ""));
  if (isNaN(amount)) return -1;
  return match[2] ? amount * 1000 : amount;
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const allJobs = await getAllJobs();

  const q = (sp?.q || "").trim().slice(0, 120);
  const location = (sp?.location || "").trim();
  const category = (sp?.category || "").trim();
  const source = (sp?.source || "").trim();
  const type = (sp?.type || "").trim();
  const sortParam = sp?.sort;
  const sort = sortParam === "deadline" || sortParam === "salary" ? sortParam : "newest";
  const deadlineHours = parseInt(sp?.deadline || "", 10);
  const needle = q.toLowerCase();

  const filtered = allJobs.filter((job) => {
    if (needle) {
      const haystack = [
        job.title,
        job.organization,
        job.description,
        job.location,
        job.region,
        job.category,
        job.employmentType,
        job.source,
        ...(job.skills || []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    if (category && category !== "all" && job.category !== category) return false;
    if (source && source !== "all" && job.source !== source) return false;
    if (type && type !== "all" && job.employmentType !== type) return false;
    if (location && location !== "all") {
      if (location === "remote") {
        if (!/remote|telework|hybrid/i.test(`${job.arrangement} ${job.employmentType} ${job.location} ${job.title}`)) {
          return false;
        }
      } else if (!`${job.location} ${job.region}`.toLowerCase().includes(location)) {
        return false;
      }
    }
    if (!isNaN(deadlineHours) && deadlineHours > 0) {
      const closes = Date.parse(job.deadline);
      if (isNaN(closes) || closes < Date.now() || closes > Date.now() + deadlineHours * 3_600_000) return false;
    }
    return true;
  });

  const results = [...filtered];
  if (sort === "deadline") {
    results.sort(
      (a, b) =>
        (Date.parse(a.deadline) || Number.MAX_SAFE_INTEGER) -
        (Date.parse(b.deadline) || Number.MAX_SAFE_INTEGER),
    );
  } else if (sort === "salary") {
    results.sort((a, b) => salaryValue(b.salary) - salaryValue(a.salary));
  }

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const requested = parseInt(sp?.page || "1", 10);
  const page = Math.min(totalPages, Math.max(1, isNaN(requested) ? 1 : requested));
  const jobs = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sources = tally(allJobs.map((j) => j.source));
  // Keep the submissions source filterable even before any submitted job
  // exists, so visitors can filter by it at all times.
  if (!sources.some((s) => s.value === "EthioSeraHub Submissions")) {
    sources.push({ value: "EthioSeraHub Submissions", count: 0 });
  }
  const categories = tally(allJobs.map((j) => j.category));
  const types = tally(allJobs.map((j) => j.employmentType)).slice(0, 6);
  const values = {
    q,
    location,
    category,
    source,
    type,
    sort,
    deadline: isNaN(deadlineHours) ? "" : String(deadlineHours),
  };
  const filtering = Boolean(q || location || category || source || type || values.deadline);

  const href = (next: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    for (const [key, raw] of Object.entries({ ...values, ...next })) {
      const value = raw === undefined ? "" : String(raw);
      if (!value || value === "all") continue;
      if (key === "sort" && value === "newest") continue;
      if (key === "page" && value === "1") continue;
      params.set(key, value);
    }
    const query = params.toString();
    return query ? `/jobs?${query}` : "/jobs";
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        <div className="max-w-[1440px] mx-auto px-margin py-space-lg w-full flex flex-col gap-space-lg">
          {/* Breadcrumbs & Header */}
          <section className="flex flex-col gap-space-sm pt-space-xs">
            <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs font-label-sm text-label-sm text-on-surface-variant">
              <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">home</span>
                <span>Home</span>
              </Link>
              <span className="text-outline-variant">/</span>
              <span className="text-primary font-semibold">All Verified Opportunities</span>
            </nav>
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md pb-space-xs">
              <div className="flex flex-col gap-1 max-w-3xl">
                <div className="flex items-center gap-space-sm flex-wrap">
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">Explore Verified Vacancies in Ethiopia</h1>
                  <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm px-2.5 py-0.5 rounded-full shadow-sm font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                    Live {results.length} {filtering ? "Matching" : "Active"} Positions
                  </span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Real-time programmatic ingest from {allJobs.length}+ verified listings across Ethiopian corporate boards, UN agencies, and Telegram channels. All verified for zero-recruitment-fee compliance.
                </p>
              </div>
              <div className="flex items-center gap-space-sm flex-wrap self-start xl:self-end">
                <a href="https://hulum-everthing.netlify.app/tools/cv-builder" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 bg-gradient-to-br from-secondary-fixed to-secondary-fixed-dim text-on-secondary-fixed px-space-md py-2.5 rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
                  <span className="w-8 h-8 rounded-lg bg-on-secondary-fixed/10 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-[20px]">description</span>
                  </span>
                  <span className="flex flex-col leading-tight text-left">
                    <span>Build Your CV</span>
                    <span className="text-[10px] font-medium opacity-75">Free CV builder</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px] opacity-60 group-hover:translate-x-0.5 transition-transform">arrow_outward</span>
                </a>
                <a href="https://hulum-everthing.netlify.app/tools/interview-preparation" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 bg-gradient-to-br from-secondary-fixed to-secondary-fixed-dim text-on-secondary-fixed px-space-md py-2.5 rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
                  <span className="w-8 h-8 rounded-lg bg-on-secondary-fixed/10 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-[20px]">record_voice_over</span>
                  </span>
                  <span className="flex flex-col leading-tight text-left">
                    <span>Interview Prep</span>
                    <span className="text-[10px] font-medium opacity-75">Practice &amp; tips</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px] opacity-60 group-hover:translate-x-0.5 transition-transform">arrow_outward</span>
                </a>
                <Link href="/alerts" className="inline-flex items-center gap-space-xs bg-primary text-on-primary hover:bg-primary-container px-space-md py-2 rounded-xl font-label-md text-label-md font-semibold transition-all shadow-sm active:scale-98">
                  <span className="material-symbols-outlined text-[18px]">add_alert</span>
                  <span>Create Search Alert</span>
                </Link>
                <Link href="/saved" className="inline-flex items-center gap-space-xs bg-surface-container-lowest text-on-surface hover:bg-surface-container-low px-space-md py-2 rounded-xl font-label-md text-label-md font-semibold transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[18px] text-secondary">bookmark</span>
                  <span>Saved Jobs</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Search & Filter Panel */}
          <JobsFilter sources={sources} categories={categories} values={values} total={results.length} />

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-space-md order-2 lg:order-1">
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between pb-space-xs">
                  <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px] text-primary">work</span>
                    Employment Type
                  </span>
                  {type && (
                    <Link href={href({ type: "" })} className="text-[11px] text-primary font-semibold hover:underline">Reset</Link>
                  )}
                </div>
                <div className="flex flex-col gap-1 pt-1">
                  {types.map((t) => (
                    <Link
                      key={t.value}
                      href={href({ type: type === t.value ? "" : t.value })}
                      className={`flex items-center justify-between p-2 rounded-xl transition-colors font-body-sm text-body-sm ${type === t.value ? "bg-primary-fixed text-on-primary-fixed font-semibold" : "text-on-surface-variant hover:bg-surface-container-low"}`}
                    >
                      <span>{t.value}</span>
                      <span className="font-label-sm text-label-sm text-outline">{t.count}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px] text-secondary">send</span>
                    Job Sources
                  </span>
                  {source ? (
                    <Link href={href({ source: "" })} className="text-[11px] text-primary font-semibold hover:underline">Reset</Link>
                  ) : (
                    <span className="text-[10px] bg-primary-fixed text-on-primary-fixed-variant px-1.5 py-0.5 rounded-full font-semibold">{sources.length} feeds</span>
                  )}
                </div>
                <p className="font-body-sm text-[12px] text-outline leading-tight">Filter jobs by the channel or board they were collected from.</p>
                <div className="flex flex-col gap-1 pt-1">
                  {sources.slice(0, 6).map((s) => (
                    <Link
                      key={s.value}
                      href={href({ source: source === s.value ? "" : s.value })}
                      className={`flex items-center justify-between gap-2 p-1.5 rounded-lg transition-colors ${source === s.value ? "bg-primary-fixed text-on-primary-fixed font-semibold" : "hover:bg-surface-container-low"}`}
                    >
                      <span className="font-label-sm text-label-sm truncate">{s.value}</span>
                      <span className="font-label-sm text-label-sm text-outline">{s.count}</span>
                    </Link>
                  ))}
                  {sources.length > 6 && (
                    <span className="font-label-sm text-label-sm text-outline px-1.5 pt-1">+{sources.length - 6} more in the Source filter</span>
                  )}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px] text-primary">post_add</span>
                    Post a Job
                  </span>
                  <span className="text-[10px] bg-primary-fixed text-on-primary-fixed-variant px-1.5 py-0.5 rounded-full font-semibold">Free</span>
                </div>
                <p className="font-body-sm text-[12px] text-outline leading-tight">
                  Share a vacancy with thousands of job seekers across Ethiopia — 100% free, no fees ever.
                </p>
                <PostJobTrigger className="inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-3 py-2 rounded-lg font-label-md text-label-md font-bold transition-all shadow-sm">
                  <span className="material-symbols-outlined text-[16px]">post_add</span>
                  Post a Job
                </PostJobTrigger>
              </div>

              <div className="bg-primary-container text-on-primary rounded-2xl p-space-md shadow-sm relative overflow-hidden flex flex-col gap-space-xs">
                <div className="absolute -right-4 -bottom-4 opacity-10 text-on-primary pointer-events-none">
                  <span className="material-symbols-outlined text-[120px]">verified_user</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary-fixed text-[24px]">verified</span>
                  <h3 className="font-headline-sm text-[16px] font-bold text-white tracking-tight">Fee-warning policy</h3>
                </div>
                <p className="font-body-sm text-[12px] text-on-primary-container leading-relaxed">
                  We flag listings that ask for payments. Automated checks cannot catch everything; verify on the employer's official page.
                </p>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-xs">
                <span className="font-headline-sm text-[14px] font-bold text-on-surface flex items-center justify-between">
                  <span>Top Sectors This Week</span>
                  <span className="text-primary font-bold text-xs">Recent mix</span>
                </span>
                <div className="pt-2 flex flex-col gap-2">
                  {[
                    { label: "Telecom & Tech", pct: 34, color: "bg-primary" },
                    { label: "Commercial Banking", pct: 28, color: "bg-secondary" },
                    { label: "UN & Development", pct: 19, color: "bg-primary-fixed-dim" },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span>{s.label}</span>
                        <span className="font-bold text-primary">{s.pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container-low rounded-full overflow-hidden">
                        <div className={`h-full ${s.color} rounded-full`} style={{ width: `${s.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* Job stream */}
            <main className="lg:col-span-8 xl:col-span-9 flex flex-col gap-space-md order-1 lg:order-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm bg-surface-container-lowest rounded-xl px-space-md py-space-sm shadow-xs">
                <div className="flex items-center gap-space-xs font-label-md text-label-md">
                  <span className="text-on-surface font-bold">
                    {results.length} Verified Vacanc{results.length === 1 ? "y" : "ies"}
                    {filtering && <span className="text-on-surface-variant font-normal"> of {allJobs.length}</span>}
                  </span>
                  <span className="text-outline-variant">•</span>
                  <span className="text-on-surface-variant">Live feed</span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span className="text-outline font-label-sm text-label-sm">Sort by:</span>
                  <SortSelect value={sort} params={values} />
                </div>
              </div>

              {jobs.map((job) => {
                const employer = jobEmployer(job);
                const source = jobSourceLabel(job);
                return (
                <article key={job.id} className="bg-surface-container-lowest rounded-2xl p-space-md sm:p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col gap-space-md group">
                  <div className="flex items-center justify-between gap-space-sm flex-wrap">
                    <div className="flex items-center gap-space-xs flex-wrap">
                      <div className="inline-flex items-center bg-surface-container-low px-2.5 py-1 rounded-md font-calendar-dual text-calendar-dual shadow-xs">
                        <span className="text-on-surface-variant font-medium">{job.published}</span>
                        <span className="mx-1.5 text-outline-variant">|</span>
                        <span className="text-primary font-bold">{job.deadline}</span>
                      </div>
                      {job.verified && (
                        <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">domain_verification</span>
                          Verified
                        </span>
                      )}
                      {job.trending && (
                        <span className="inline-flex items-center gap-1 bg-secondary-fixed text-on-secondary-fixed-variant px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px]">star</span>
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-space-xs">
                      <button aria-label="Save Job" className="text-outline hover:text-secondary transition-colors p-1 rounded-full hover:bg-surface-container-low">
                        <span className="material-symbols-outlined text-[20px]">bookmark_border</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-space-md">
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-headline-sm text-[14px] font-bold text-primary hover:underline cursor-pointer">
                          {employer || <span className="text-outline font-normal">Employer not stated</span>}
                        </span>
                        {job.verified && <span className="material-symbols-outlined text-secondary text-[16px]">verified</span>}
                        <span className="text-outline-variant font-label-sm">•</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{job.category}</span>
                      </div>
                      <Link href={`/jobs/${job.id}`} className="font-headline-sm text-headline-sm text-on-surface hover:text-primary transition-colors tracking-tight font-bold group-hover:text-primary">
                        {job.title}
                      </Link>
                      <div className="flex items-center gap-space-md text-on-surface-variant font-body-sm text-body-sm flex-wrap mt-1">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-outline">location_on</span>
                          <span>{job.location}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-outline">work</span>
                          <span>{job.employmentType}</span>
                        </span>
                        <span className="flex items-center gap-1 text-primary font-bold">
                          <span className="material-symbols-outlined text-[16px]">payments</span>
                          <span>{job.salary || "Negotiable"}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 leading-relaxed">
                    {jobSummary(job) || job.title}
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-sm pt-space-xs">
                    <div className="flex items-center gap-space-xs flex-wrap">
                      <span className="inline-flex items-center gap-1 font-label-sm text-label-sm bg-surface-container-low text-primary px-2.5 py-1 rounded-lg">
                        <span className="material-symbols-outlined text-[14px]">send</span>
                        <span>via {source || "source"}</span>
                      </span>
                      <span className="inline-flex items-center font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant px-2.5 py-1 rounded-lg">
                        {job.experience}
                      </span>
                      <span className="inline-flex items-center font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant px-2.5 py-1 rounded-lg">
                        {job.arrangement}
                      </span>
                    </div>
                    <div className="flex items-center gap-space-xs">
                      <Link href={`/jobs/${job.id}`} className="inline-flex items-center justify-center gap-1 bg-surface-container-low text-on-surface hover:bg-surface-container px-3.5 py-2 rounded-xl font-label-md text-label-md font-semibold transition-colors">
                        <span>View Details</span>
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </Link>
                      <a href={job.applicationLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm">
                        <span>Apply Now</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </a>
                    </div>
                  </div>
                </article>
                );
              })}

              {jobs.length === 0 && (
                <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col items-center text-center gap-space-sm">
                  <span className="material-symbols-outlined text-[40px] text-outline">search_off</span>
                  <div className="font-headline-sm text-[18px] font-bold text-on-surface">No jobs match these filters</div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                    Try a different keyword, location or source. New listings are ingested every minute.
                  </p>
                  <Link href="/jobs" className="mt-1 inline-flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2 rounded-xl font-label-md text-label-md font-semibold hover:bg-primary-container transition-colors">
                    <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                    Clear all filters
                  </Link>
                </div>
              )}

              <div className="flex flex-col gap-space-md pt-space-xs">
                <div className="bg-surface-container-low rounded-xl px-space-md py-space-sm flex flex-col sm:flex-row items-center justify-between gap-space-xs shadow-xs">
                  <div className="flex items-center gap-space-sm">
                    <div className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                    </div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant">
                      <span className="font-semibold text-on-surface">Auto-Ingest Active:</span> {allJobs.length} verified listings.
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm bg-surface-container-lowest p-space-md rounded-2xl shadow-xs">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Showing <strong className="text-on-surface font-semibold">{jobs.length}</strong> of {results.length} positions (page {page} of {totalPages})
                  </span>
                  <nav className="flex items-center gap-1" aria-label="Pagination">
                    {page > 1 && (
                      <Link href={href({ page: page - 1 })} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Prev</Link>
                    )}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                      .map((p, idx, arr) => (
                        <span key={p} className="flex items-center gap-1">
                          {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-outline">…</span>}
                          <Link
                            href={href({ page: p })}
                            className={`px-3 py-1.5 rounded-lg font-label-sm transition-colors ${p === page ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface hover:bg-surface-container"}`}
                          >
                            {p}
                          </Link>
                        </span>
                      ))}
                    {page < totalPages && (
                      <Link href={href({ page: page + 1 })} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Next</Link>
                    )}
                  </nav>
                </div>
              </div>
            </main>
          </div>
        </div>
      </main>
    </div>
  );
}