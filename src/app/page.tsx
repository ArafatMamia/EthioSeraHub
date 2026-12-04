import type { Metadata } from "next";
import Link from "next/link";
import PostJobTrigger from "@/components/PostJobTrigger";
import { getAllJobs, getArticles } from "@/lib/store";
import { getAllTenders } from "@/lib/tender-store";
import { jobEmployer, jobSourceLabel, jobSummary, type Job } from "@/data/jobs";

/** Newest listing that reads well in the small bot mockup: a named employer,
 * a title that is not the raw scraped "Job Title: …" blob, and a link out. */
function showcaseJob(jobs: Job[]): Job | undefined {
  return (
    jobs.find((j) => {
      const employer = jobEmployer(j);
      return (
        employer &&
        !/^about\b/i.test(employer) &&
        !/^job title:/i.test(j.title) &&
        j.title.length <= 90 &&
        (j.applicationLink || j.source)
      );
    }) || jobs[0]
  );
}

/** Scraped locations can carry the rest of the post; keep the place only. */
function shortLocation(location: string): string {
  const place = (location || "").split(/\n|\bSalary\b|\bDeadline\b|\bJob Type\b/i)[0].replace(/[,;·|\s]+$/, "").trim();
  return place.length > 42 ? place.slice(0, 41).trimEnd() + "…" : place || "Ethiopia";
}
import { SOURCES } from "@/lib/sources";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  verification: {
    google: "google410d851896f15986.html",
  },
};

export default async function Home() {
  const jobs = await getAllJobs();
  const articles = getArticles();
  const tenders = await getAllTenders();
  const enabledSources = SOURCES.filter((s) => s.enabled);
  const channels = enabledSources.length;
  const recentJobs = jobs.slice(0, 3);
  // The phone mockup on the home page previews a real listing, not an invented
  // one, and its buttons go to that listing.
  const previewJob = showcaseJob(jobs);
  const recentNews = articles.slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background">
        {/* HERO SECTION */}
        <section className="relative w-full overflow-hidden bg-surface-container-low py-space-xl lg:py-16">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/4 -right-24 w-80 h-80 bg-secondary-fixed/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative max-w-[1440px] mx-auto px-margin">
            <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
              <div className="inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-surface-container text-on-surface shadow-sm">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary" />
                </span>
                <span className="font-label-sm text-label-sm tracking-wider uppercase text-primary font-bold">Real-Time Civic &amp; Employment Engine</span>
                <span className="text-outline-variant font-label-sm hidden sm:inline">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:inline">Synced across {channels}+ Ethiopian Channels</span>
              </div>
              <div className="flex items-center bg-surface-container-lowest px-space-sm py-1 rounded-xl shadow-sm font-calendar-dual text-calendar-dual">
                <span className="text-on-surface-variant font-medium flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary">calendar_today</span>
                  Live
                </span>
                <span className="mx-space-xs text-outline-variant">|</span>
                <span className="text-primary-container font-semibold">EthioSeraHub</span>
              </div>
            </div>
            <div className="max-w-4xl mb-space-lg">
              <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
                Ethiopia’s Pulse for Jobs, Tenders &amp; Breaking News
              </h1>
                              <div className="mt-space-xs font-headline-sm text-headline-sm text-secondary font-semibold">የሥራ፣ የመወዳደሪያ እና የዜና መረጃዎች በአንድ ቦታ</div>
              <p className="mt-space-md font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
                EthioSeraHub is an Ethiopia-focused jobs, tenders and news desk, not a firehose of forwarded messages. Every listing names the publisher it came from and carries a source-verification label, postings that ask applicants for fees are flagged or removed, and direct submissions are reviewed before they go live. Employers who would rather hand over the work can have a vacancy run end to end — screening and shortlist included — with the hiring decision staying with them; tender seekers get aggregated government, NGO and institutional bids with deadlines, eligibility checks and a bid-readiness scorer; and our recruitment team can source, screen and shortlist candidates on your behalf.
              </p>
              <div className="mt-space-md max-w-3xl relative">
                <div className="relative overflow-hidden rounded-[28px] border-2 border-dashed border-secondary/50 bg-gradient-to-br from-secondary-fixed via-secondary-fixed/60 to-surface-container-lowest px-space-md py-space-md sm:px-space-lg sm:py-space-md shadow-md">
                  <span className="absolute -top-16 -right-10 h-40 w-40 rounded-full bg-surface-container-lowest/50 blur-2xl pointer-events-none" />
                  <div className="relative flex flex-wrap items-center justify-between gap-space-sm">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 font-label-sm text-[10px] uppercase tracking-[0.22em] font-bold text-secondary">
                        <span className="material-symbols-outlined text-[14px]">campaign</span>
                        For employers · always
                      </span>
                      <p className="mt-1.5 font-headline-xl text-[32px] sm:text-[46px] leading-[0.95] font-extrabold tracking-tight text-on-surface">
                        Posting a job is{" "}
                        <span className="text-secondary">100% FREE</span>
                      </p>
                      <p className="mt-1.5 font-body-md text-[13px] sm:text-body-md text-on-surface-variant">
                        No posting fee. No credit card. No catch — the price never changes.
                      </p>
                    </div>
                    <div className="shrink-0 -rotate-6 rounded-2xl border-4 border-secondary/70 px-3 py-1.5 sm:px-4 sm:py-2 text-center shadow-sm bg-surface-container-lowest/40">
                      <span className="block font-headline-md text-[20px] sm:text-[24px] font-extrabold leading-none text-secondary">FREE</span>
                      <span className="block font-label-sm text-[9px] uppercase tracking-[0.18em] text-secondary/80">forever</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm mt-space-lg">
                <Link href="/jobs" className="inline-flex items-center gap-space-xs px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-all shadow-md hover:shadow-lg">
                  <span className="material-symbols-outlined text-[20px]">work</span>
                  <span>Explore {jobs.length}+ Jobs</span>
                </Link>
                <Link href="/news" className="inline-flex items-center gap-space-xs px-6 py-3 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container transition-all shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">newspaper</span>
                  <span>Read Economic News Wire</span>
                </Link>
                <Link href="/tenders" className="inline-flex items-center gap-space-xs px-6 py-3 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container transition-all shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">gavel</span>
                  <span>Browse {tenders.length}+ Tenders &amp; Bids</span>
                </Link>
                <PostJobTrigger className="inline-flex items-center gap-space-xs px-6 py-3 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md hover:bg-secondary-fixed-dim transition-all shadow-sm cursor-pointer">
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  <span>Post a Job — Free</span>
                </PostJobTrigger>
                <Link href="/alerts" className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary hover:underline pl-space-xs py-2">
                  <span>or Connect Telegram Bot (@EthioSeraHubBot)</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
            <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-xl max-w-5xl">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm">
                <div className="md:col-span-5 flex items-center bg-surface-container-low px-space-md py-space-xs rounded-lg">
                  <span className="material-symbols-outlined text-outline mr-space-xs text-[20px]">search</span>
                  <div className="flex flex-col w-full min-w-0">
                    <label className="text-[10px] uppercase font-bold text-outline tracking-wider font-label-sm">Keywords</label>
                    <input className="w-full bg-transparent border-0 outline-none text-on-surface placeholder:text-outline font-body-md text-body-md" placeholder="e.g. Software Engineer, Banking, CBE..." type="text" />
                  </div>
                </div>
                <div className="md:col-span-3 flex items-center bg-surface-container-low px-space-md py-space-xs rounded-lg">
                  <span className="material-symbols-outlined text-outline mr-space-xs text-[20px]">location_on</span>
                  <div className="flex flex-col w-full min-w-0">
                    <label className="text-[10px] uppercase font-bold text-outline tracking-wider font-label-sm">Region / Hub</label>
                    <select className="w-full bg-transparent border-0 outline-none text-on-surface font-body-md text-body-md cursor-pointer">
                      <option value="all">All Ethiopia</option>
                      <option value="addis-bole">Addis Ababa (Bole / Kazanchis)</option>
                      <option value="hawassa">Hawassa Industrial Park</option>
                      <option value="dire-dawa">Dire Dawa Free Trade</option>
                      <option value="bahir-dar">Bahir Dar &amp; Amhara</option>
                      <option value="adama">Adama &amp; Oromia</option>
                      <option value="remote">Remote / Diaspora Eligible</option>
                    </select>
                  </div>
                </div>
                <div className="md:col-span-2 flex items-center bg-surface-container-low px-space-md py-space-xs rounded-lg">
                  <span className="material-symbols-outlined text-outline mr-space-xs text-[20px]">category</span>
                  <div className="flex flex-col w-full min-w-0">
                    <label className="text-[10px] uppercase font-bold text-outline tracking-wider font-label-sm">Stream</label>
                    <select className="w-full bg-transparent border-0 outline-none text-on-surface font-body-md text-body-md cursor-pointer">
                      <option value="jobs">All Jobs</option>
                      <option value="news">Policy &amp; News</option>
                      <option value="internships">Graduate Trainee</option>
                    </select>
                  </div>
                </div>
                <div className="md:col-span-2 flex items-stretch">
                  <Link href="/jobs" className="w-full flex items-center justify-center gap-space-xs px-space-md py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors shadow">
                    <span className="material-symbols-outlined text-[18px]">travel_explore</span>
                    <span>Find Now</span>
                  </Link>
                </div>
              </div>
              <div className="mt-space-md pt-space-xs flex flex-wrap items-center gap-space-xs">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold mr-space-xs">Trending Inquiries:</span>
                {["Commercial Bank of Ethiopia", "Safaricom Graduate Trainee", "UNDP Ethiopia", "NBE Forex Directives", "Telebirr Engineering"].map((q) => (
                  <button key={q} type="button" className="px-space-sm py-1 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-label-sm text-label-sm transition-colors">{q}</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SOCIAL PROOF & KEY METRICS BAR */}
        <section className="w-full bg-surface-container-lowest py-space-lg shadow-sm">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-space-md">
              {[
                { value: `${jobs.length}+`, label: "Active job listings", icon: "work", bg: "bg-primary-fixed", color: "text-primary-container" },
                { value: `${tenders.length}+`, label: "Open tenders & bids", icon: "gavel", bg: "bg-surface-container", color: "text-secondary" },
                { value: `${channels}+`, label: "Synced Telegram & Gazettes", icon: "cell_tower", bg: "bg-surface-container", color: "text-secondary" },
                { value: `${articles.length}+`, label: "News articles indexed", icon: "article", bg: "bg-secondary-fixed", color: "text-on-secondary-fixed-variant" },
                { value: "Free", label: "No charge to job seekers", icon: "shield", bg: "bg-primary-fixed-dim/40", color: "text-primary" },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-space-md p-space-sm rounded-xl hover:bg-surface-container-low transition-colors">
                  <div className={`h-12 w-12 rounded-xl ${m.bg} flex items-center justify-center ${m.color} flex-shrink-0`}>
                    <span className="material-symbols-outlined text-[28px]">{m.icon}</span>
                  </div>
                  <div>
                    <div className="font-headline-md text-headline-md text-on-surface font-extrabold tracking-tight">{m.value}</div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant">{m.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="w-full py-space-xl lg:py-20 bg-background">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
              <div>
                <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-widest">Architected for Speed &amp; Trust</span>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mt-space-xs">How EthioSeraHub Delivers Ground-Truth Intelligence</h2>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">A continuous high-velocity ingest pipeline turning fragmented social broadcasts into structured, vetted, and actionable civic data.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg relative">
              {[
                { n: "01", title: "Instant Multi-Source Ingestion", body: `Continuous automated crawlers poll ${channels}+ authenticated Telegram channels, corporate career boards, and ministry gazettes.`, footer: "Scan Frequency: 30s", extra: "Latency < 1.2s" },
                { n: "02", title: "Zero-Fee Scam & Authenticity Shield", body: "Proprietary anti-fraud filter scans each post for illicit recruitment fee solicitations before any vacancy enters the live feed.", footer: "Automated fee-language checks", extra: "Not a guarantee" },
                { n: "03", title: "Omnichannel Real-Time Delivery", body: "Browse on the web or receive instant automated keyword push notifications directly through our verified Telegram Bot.", footer: "Dual E.C. / G.C.", extra: "@EthioSeraHubBot" },
              ].map((s, i) => (
                <div key={s.n} className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <span className="font-headline-sm text-headline-sm font-extrabold text-secondary">{s.n}</span>
                      <div className="h-10 w-10 rounded-full bg-surface-container flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[22px]">{i === 0 ? "bolt" : i === 1 ? "verified_user" : "send"}</span>
                      </div>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs">{s.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{s.body}</p>
                  </div>
                  <div className="mt-space-lg pt-space-sm bg-surface-container-low px-space-md py-space-xs rounded-lg flex items-center justify-between text-[11px] font-label-sm text-on-surface-variant">
                    <span>{s.footer}</span>
                    <span className={i === 1 ? "text-secondary font-bold" : "text-primary font-bold"}>{s.extra}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LIVE INTERACTIVE TEASERS */}
        <section className="w-full py-space-xl bg-surface-container-low">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm mb-space-lg">
              <div>
                <div className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary font-bold tracking-wider uppercase mb-1">
                  <span className="h-2 w-2 rounded-full bg-primary-container" />
                  Real-Time Intelligence Streams
                </div>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">Live Opportunity &amp; Economic Wire</h2>
              </div>
              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Live polling active</span>
                <span className="material-symbols-outlined text-[18px] text-primary-container animate-spin">sync</span>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              {/* Jobs column */}
              <div className="lg:col-span-6 flex flex-col gap-space-md">
                <div className="flex items-center justify-between bg-surface-container-lowest px-space-md py-space-sm rounded-xl shadow-sm">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[20px] text-primary">work</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Recent job listings</h3>
                  </div>
                  <Link href="/jobs" className="font-label-md text-label-md text-primary font-semibold hover:underline flex items-center">
                    View all {jobs.length} <span className="material-symbols-outlined text-[16px] ml-0.5">arrow_forward</span>
                  </Link>
                </div>
                {recentJobs.map((job) => {
                  const employer = jobEmployer(job);
                  const source = jobSourceLabel(job);
                  const summary = jobSummary(job);
                  const posted = (job.published || "").slice(0, 10);
                  return (
                  <div key={job.id} className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-space-sm">
                      <Link href={`/jobs/${job.id}`} className="font-headline-sm text-headline-sm text-on-surface font-bold hover:text-primary transition-colors">
                        {job.title}
                      </Link>
                      {job.verified ? (
                        <span className="shrink-0 px-space-xs py-0.5 rounded bg-primary-fixed/40 text-primary font-label-sm text-[10px] font-bold uppercase tracking-wider flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-[12px]">source</span> Source listed
                        </span>
                      ) : (
                        <span className="shrink-0 px-space-xs py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-[10px] font-bold uppercase tracking-wider">Listing</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      <span className={`font-body-sm text-body-sm font-semibold ${employer ? "text-primary" : "text-outline font-normal"}`}>
                        {employer || "Employer not stated"}
                      </span>
                      {employer && job.verified && <span className="material-symbols-outlined text-[14px] text-primary" title="Verified Employer">verified</span>}
                      {source && <span className="font-body-sm text-body-sm text-on-surface-variant">· via {source}</span>}
                    </div>
                    {summary && (
                      <p className="mt-space-xs font-body-sm text-body-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                        {summary}
                      </p>
                    )}
                    <div className="mt-space-sm flex flex-wrap items-center gap-x-space-sm gap-y-1 text-on-surface-variant font-label-sm text-label-sm">
                      {posted && (
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                          {posted}
                        </span>
                      )}
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">location_on</span>
                          {job.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">work</span>
                        {job.employmentType} · {job.arrangement}
                      </span>
                      {job.deadline && /^\d{4}-\d{2}-\d{2}$/.test(job.deadline) && (
                        <span className="inline-flex items-center gap-1 text-secondary font-medium">
                          <span className="material-symbols-outlined text-[14px]">event_busy</span>
                          Apply by {job.deadline}
                        </span>
                      )}
                    </div>
                    <div className="mt-space-md pt-space-sm flex flex-wrap items-center justify-between gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                      <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">{job.category}</span>
                      <Link href={`/jobs/${job.id}`} className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-container">
                        <span>View Details</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                  );
                })}
              </div>
              {/* News column */}
              <div className="lg:col-span-6 flex flex-col gap-space-md">
                <div className="flex items-center justify-between bg-surface-container-lowest px-space-md py-space-sm rounded-xl shadow-sm">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[20px] text-secondary">trending_up</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Economic &amp; Policy Intelligence Wire</h3>
                  </div>
                  <Link href="/news" className="font-label-md text-label-md text-primary font-semibold hover:underline flex items-center">
                    News Wire Archive <span className="material-symbols-outlined text-[16px] ml-0.5">arrow_forward</span>
                  </Link>
                </div>
                {recentNews.map((a) => (
                  <article key={a.id} className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between gap-space-sm mb-space-xs">
                      <div className="inline-flex items-center gap-space-xs font-label-sm text-label-sm text-primary font-bold">
                        <span className="px-space-xs py-0.5 rounded bg-surface-container-low text-primary">{a.category}</span>
                        <span className="text-on-surface-variant text-[11px] font-normal">{a.published}</span>
                      </div>
                      <span className="material-symbols-outlined text-outline text-[18px]">bookmark_border</span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold hover:text-primary transition-colors cursor-pointer">{a.headline}</h4>
                    <p className="mt-space-xs font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{a.summary}</p>
                    <div className="mt-space-sm pt-space-xs flex items-center justify-between text-[11px] font-label-sm text-on-surface-variant">
                      <div className="flex items-center gap-space-xs">
                        <span className="text-primary font-semibold">Source: {a.publisher}</span>
                        <span>•</span>
                        <span>{a.language}</span>
                      </div>
                      <Link href={`/news/${a.id}`} className="text-secondary font-semibold hover:underline">Read Analysis →</Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* VERIFIED ECOSYSTEM & CHANNELS NETWORK */}
        <section className="w-full py-space-xl bg-background">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="text-center max-w-2xl mx-auto mb-space-xl">
              <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-widest">Ingestion Matrix</span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mt-1">Direct Pipelines into Ethiopia's Most Trusted Feeds</h2>
              <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">We eliminate channel overload by consolidating verified announcements from media houses, banks, and development partners into a clean interface.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-space-sm">
              {[
                { name: "@TikvahEthiopia", sub: "Verified Media", icon: "send" },
                { name: "@EthioJobs", sub: "Verified Career", icon: "work_outline" },
                { name: "@ShegerPress", sub: "Radio Wire", icon: "radio" },
                { name: "CBE Careers", sub: "Public Banking", icon: "account_balance" },
                { name: "Safaricom ET", sub: "Telecom Partner", icon: "signal_cellular_alt" },
                { name: "UN Ethiopia", sub: "Development", icon: "public" },
                { name: "ENA Agency", sub: "National Press", icon: "article" },
              ].map((p) => (
                <div key={p.name} className="bg-surface-container-lowest p-space-sm rounded-xl shadow-sm flex flex-col items-center text-center hover:bg-surface-container-low transition-colors">
                  <div className="h-12 w-12 rounded-full bg-surface-container flex items-center justify-center text-primary mb-space-xs">
                    <span className="material-symbols-outlined text-[24px]">{p.icon}</span>
                  </div>
                  <div className="font-label-md text-label-md font-bold text-on-surface">{p.name}</div>
                  <div className="text-[11px] text-on-surface-variant mt-0.5">Source</div>
                  <span className="mt-2 px-1.5 py-0.5 rounded bg-surface-container text-primary text-[10px] font-bold">{p.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TRUST & ZERO-FEE */}
        <section className="w-full py-space-lg bg-surface-container-lowest">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="bg-primary-container text-on-primary rounded-xl p-space-lg md:p-space-xl relative overflow-hidden shadow-lg">
              <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-primary-fixed/10 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-space-lg items-center">
                <div className="md:col-span-8">
                  <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-md font-label-sm text-label-sm text-on-primary mb-space-sm">
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    EthioSeraHub Anti-Fraud Integrity Compact
                  </div>
                  <h3 className="font-headline-lg text-headline-lg text-on-primary font-bold tracking-tight">100% Free &amp; Zero Recruitment Fee Policy</h3>
                  <p className="mt-space-xs font-body-md text-body-md text-on-primary-container leading-relaxed">Legitimate Ethiopian employers and multinational institutions never request upfront registration fees, interview payments, or airtime top-ups. Our automated guardrails detect, flag, and blacklist any predatory posting before it reaches your screen.</p>
                </div>
                <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-space-sm justify-center items-start md:items-end">
                  {["Zero Registration Fees", "No Airtime Credit Solicitations"].map((t) => (
                    <div key={t} className="flex items-center gap-space-xs text-on-primary font-label-md text-label-md">
                      <span className="material-symbols-outlined text-[20px] text-primary-fixed">check_circle</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FREE JOB POSTING */}
        <section className="w-full py-space-xl bg-background">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-md grid gap-space-lg lg:grid-cols-12 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-low font-label-sm text-label-sm text-secondary font-bold mb-space-sm">
                  <span className="material-symbols-outlined text-[16px]">campaign</span>
                  For employers &amp; recruiters
                </div>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">Post a job for free. Always.</h2>
                <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  No posting fees. No registration charge. No credit card. Publish your vacancy on EthioSeraHub and it goes straight to our verified Telegram group and the live jobs feed — reaching thousands of Ethiopian job seekers in minutes.
                </p>
                <div className="mt-space-md flex flex-wrap items-center gap-space-sm">
                  {["100% free postings", "No account needed", "Live within minutes"].map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 px-space-sm py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm">
                      <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-space-sm">
                <PostJobTrigger className="inline-flex items-center justify-center gap-space-xs px-6 py-3.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container transition-all shadow-md cursor-pointer">
                  <span className="material-symbols-outlined text-[20px]">post_add</span>
                  <span>Post a Job — Free</span>
                </PostJobTrigger>
                <Link href="/jobs" className="inline-flex items-center justify-center gap-space-xs px-6 py-3 rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container transition-colors">
                  <span className="material-symbols-outlined text-[18px]">work</span>
                  <span>Browse open roles</span>
                </Link>
                <p className="text-center font-body-sm text-body-sm text-on-surface-variant">Free for seekers. Free for employers. Free forever.</p>
              </div>
            </div>
          </div>
        </section>

        {/* MOBILE / TELEGRAM BOT HIGHLIGHT */}
        <section className="w-full py-space-xl bg-background">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="bg-surface-container-lowest rounded-xl p-space-lg md:p-space-xl shadow-md">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-low font-label-sm text-label-sm text-secondary font-bold mb-space-sm">
                    <span className="material-symbols-outlined text-[16px]">smart_toy</span>
                    Official Telegram Bot: @EthioSeraHubBot
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">Instant Career Alerts Directly Inside Your Telegram</h2>
                  <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant leading-relaxed">Configure your desired industries, minimum salary brackets, and preferred Ethiopian cities. Get instant alerts within 60 seconds of any employer release.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md mt-space-lg">
                    {[
                      { icon: "notifications_active", title: "Instant Sub-City Matching", body: "Filter Bole, Kazanchis, Hawassa, or Remote listings only." },
                      { icon: "wb_sunny", title: "8:00 AM Morning Digest", body: "Concise briefing of new vacancies and bank recruitments." },
                      { icon: "payments", title: "Salary Band Filters", body: "Set minimum thresholds in ETB or UN pay grades." },
                      { icon: "lock", title: "Zero Privacy Leak", body: "No phone number sharing required; strictly bot-driven." },
                    ].map((f) => (
                      <div key={f.title} className="flex items-start gap-space-sm">
                        <div className="h-8 w-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary flex-shrink-0">
                          <span className="material-symbols-outlined text-[18px]">{f.icon}</span>
                        </div>
                        <div>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold text-[15px]">{f.title}</h4>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{f.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-space-lg flex flex-wrap items-center gap-space-sm">
                    <Link href="/alerts" className="inline-flex items-center gap-space-xs px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors shadow">
                      <span className="material-symbols-outlined text-[20px]">send</span>
                      <span>Launch @EthioSeraHubBot</span>
                    </Link>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Free for users • No registration fee</span>
                  </div>
                </div>
                <div className="lg:col-span-5 flex justify-center">
                  <div className="w-full max-w-sm bg-surface-container-low rounded-xl p-space-md shadow-lg border-2 border-surface-container">
                    <div className="flex items-center justify-between pb-space-sm border-b border-outline-variant/30">
                      <div className="flex items-center gap-space-xs">
                        <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold">ES</div>
                        <div>
                          <div className="font-headline-sm text-[14px] text-on-surface font-bold">EthioSera Alerts Bot</div>
                          <div className="text-[11px] text-on-surface-variant flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary-container" /> bot • official
                          </div>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline text-[20px]">more_vert</span>
                    </div>
                    <div className="py-space-md space-y-space-sm">
                      <div className="bg-surface-container-lowest p-space-sm rounded-lg shadow-sm">
                        <div className="flex items-center justify-between text-[11px] font-label-sm text-primary mb-1">
                          <span className="font-bold">⚡ NEW VACANCY MATCH</span>
                          <span className="text-on-surface-variant">{previewJob ? previewJob.published : "—"}</span>
                        </div>
                        {previewJob ? (
                          <>
                            <div className="font-bold text-on-surface text-[13px] line-clamp-2">{previewJob.title}</div>
                            <div className="text-[12px] text-on-surface-variant truncate">{jobEmployer(previewJob) || "Employer not stated"}</div>
                            <div className="mt-2 text-[11px] bg-surface-container-low p-1.5 rounded flex justify-between items-center gap-1 text-on-surface">
                              <span className="truncate">📍 {shortLocation(previewJob.location)}</span>
                              {previewJob.salary && <span className="font-semibold text-secondary whitespace-nowrap">{previewJob.salary}</span>}
                            </div>
                            <div className="mt-2 flex gap-1">
                              <a
                                href={previewJob.applicationLink || previewJob.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 py-1 text-center bg-primary-container text-on-primary rounded text-[11px] font-semibold hover:bg-primary transition-colors"
                              >
                                Apply Now
                              </a>
                              <Link href={`/jobs/${previewJob.id}`} className="px-2 py-1 bg-surface-container text-on-surface rounded text-[11px] hover:bg-surface-container-high transition-colors">
                                Details
                              </Link>
                            </div>
                          </>
                        ) : (
                          <p className="text-[12px] text-on-surface-variant">No listing ingested yet.</p>
                        )}
                      </div>
                      <div className="bg-primary/5 p-space-xs rounded text-[11px] text-primary flex items-center gap-1 font-medium">
                        <span className="material-symbols-outlined text-[14px]">info</span>
                        Tap /settings to change your sub-city and salary alerts anytime.
                      </div>
                    </div>
                    <div className="bg-surface-container-lowest p-2 rounded-lg flex items-center justify-between text-outline text-[12px]">
                      <span>Search by keyword...</span>
                      <span className="material-symbols-outlined text-[18px] text-primary">send</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW WE VERIFY */}
        <section className="w-full py-space-xl bg-surface-container-low">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="text-center max-w-2xl mx-auto mb-space-xl">
              <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-widest">Verification & Transparency</span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mt-1">How EthioSeraHub Handles Listings</h2>
              <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">We do not claim user testimonials or guaranteed results. Instead, we publish how information is collected, labelled and corrected.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {[
                { title: "Source labels", body: "Every listing names the channel or publisher it came from, with a verified or unverified label based on source identity checks." },
                { title: "Fee warnings", body: "Listings that ask for registration fees, interview payments or airtime top-ups are flagged or removed. Automated checks cannot catch everything." },
                { title: "Corrections", body: "Errors and broken links can be reported and are reviewed against the original source. See the Corrections Policy." },
              ].map((c) => (
                <div key={c.title} className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs">{c.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{c.body}</p>
                  </div>
                  <div className="mt-space-lg pt-space-sm">
                    <Link href="/job-verification" className="text-primary font-semibold hover:underline">Read the verification policy →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOUR SERVICES */}
        <section className="w-full py-space-xl bg-surface-container-low">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="text-center max-w-2xl mx-auto mb-space-xl">
              <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-widest">What we do</span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mt-1">Four services, one Ethiopian platform</h2>
              <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">Aggregated jobs and news stay free. Employers can hand us a vacancy to run end to end, and job seekers can get career support.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-space-lg">
              {[
                { n: "01", icon: "work", title: "Jobs Aggregation", body: "Vacancies collected from Ethiopian employers, job boards, Telegram channels and public announcements, with source links and verification labels.", href: "/jobs", cta: "Browse jobs" },
                { n: "02", icon: "newspaper", title: "News Aggregation", body: "Ethiopian economic, policy and employment news from different publishers, attributed to the original source.", href: "/news", cta: "Read the news wire" },
                { n: "03", icon: "groups", title: "Recruitment Services", body: "Managed hiring for employers: vacancy intake, publication, application collection, AI-assisted screening against your criteria and a human-reviewed shortlist.", href: "/services", cta: "See recruitment services" },
                { n: "04", icon: "school", title: "Career Services", body: "CV writing, interview preparation and career support for graduates, career changers and returning professionals.", href: "/guides", cta: "Explore career guides" },
                { n: "05", icon: "gavel", title: "Tenders & Bids", body: "Ethiopian government, NGO and institutional tenders, grants and investment incentives with deadlines, eligibility and a bid-readiness scorer.", href: "/tenders", cta: "Browse tenders" },
              ].map((c) => (
                <div key={c.title} className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <div className="h-10 w-10 rounded-full bg-surface-container flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[20px]">{c.icon}</span>
                      </div>
                      <span className="font-label-sm text-label-sm font-bold text-outline">{c.n}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs">{c.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{c.body}</p>
                  </div>
                  <div className="mt-space-lg pt-space-sm">
                    <Link href={c.href} className="text-primary font-semibold hover:underline">{c.cta} →</Link>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-space-lg text-center font-body-sm text-body-sm text-on-surface-variant">
              The public job feed and news wire stay free. Recruitment and career services are separate engagements, with scope and any fees agreed in writing first.{" "}
              <Link href="/services" className="text-primary font-semibold hover:underline">Learn about recruitment services →</Link>
            </p>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="w-full py-space-xl bg-background">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="bg-primary text-on-primary rounded-xl p-space-xl text-center relative overflow-hidden shadow-xl">
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-fixed/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-md font-label-sm text-label-sm text-primary-fixed mb-space-md">
                  <span>የሥራ ዕድሎችን በቀላሉ ያግኙ</span>
                  <span>•</span>
                  <span>Ethiopian Civic Hub</span>
                </div>
                <h2 className="font-headline-xl text-headline-xl font-extrabold text-on-primary tracking-tight">Ready to stay ahead in Ethiopia’s job market and economy?</h2>
                <p className="mt-space-md font-body-lg text-body-lg text-on-primary-container max-w-2xl mx-auto">Join Ethiopians using EthioSeraHub every day to land verified careers, follow hiring news, and track national policy developments.</p>
                <div className="mt-space-xl flex flex-wrap items-center justify-center gap-space-md">
                  <Link href="/jobs" className="inline-flex items-center gap-space-xs px-8 py-3.5 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-md text-label-md font-bold hover:bg-white transition-all shadow-md">
                    <span className="material-symbols-outlined text-[20px]">search</span>
                    <span>Start Searching Jobs</span>
                  </Link>
                  <Link href="/alerts" className="inline-flex items-center gap-space-xs px-8 py-3.5 rounded-xl bg-surface-container-lowest/10 text-on-primary border border-surface-container-lowest/20 hover:bg-surface-container-lowest/20 font-label-md text-label-md font-bold transition-all">
                    <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                    <span>Add Telegram Bot</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}