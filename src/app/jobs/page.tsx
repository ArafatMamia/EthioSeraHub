import Link from "next/link";
import { getJobs } from "@/lib/store";
import { jobEmployer, jobSourceLabel, jobSummary } from "@/data/jobs";

const PAGE_SIZE = 24;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const allJobs = getJobs();
  const totalPages = Math.max(1, Math.ceil(allJobs.length / PAGE_SIZE));
  const requested = parseInt(sp?.page || "1", 10);
  const page = Math.min(totalPages, Math.max(1, isNaN(requested) ? 1 : requested));
  const jobs = allJobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
                    Live {allJobs.length} Active Positions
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
          <section className="bg-surface-container-lowest rounded-2xl shadow-md p-space-md sm:p-space-lg flex flex-col gap-space-md relative">
            <div className="flex flex-col lg:flex-row items-stretch gap-space-sm">
              <div className="relative flex-1 flex items-center bg-surface-container-low rounded-xl px-space-md py-2 transition-all focus-within:bg-surface-container-lowest focus-within:shadow-md">
                <span className="material-symbols-outlined text-primary text-[22px] mr-space-sm">search</span>
                <input className="w-full bg-transparent border-0 outline-none text-on-surface placeholder:text-outline font-body-md text-body-md" placeholder="Search job title, tech stack, ministry, NGO or company..." type="text" />
              </div>
              <div className="flex items-center gap-space-xs flex-wrap sm:flex-nowrap">
                <div className="relative flex-1 sm:w-48 bg-surface-container-low rounded-xl px-space-sm py-2 flex items-center justify-between cursor-pointer">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">location_on</span>
                  <select className="w-full bg-transparent border-0 outline-none font-label-md text-label-md text-on-surface cursor-pointer pr-4 appearance-none">
                    <option value="all">All Ethiopia</option>
                    <option value="bole">Addis Ababa — Bole</option>
                    <option value="hawassa">Hawassa</option>
                    <option value="diredawa">Dire Dawa</option>
                    <option value="bahirdar">Bahir Dar</option>
                    <option value="mekelle">Mekelle</option>
                    <option value="remote">Remote / Telework</option>
                  </select>
                  <span className="material-symbols-outlined text-[16px] text-outline pointer-events-none absolute right-2">expand_more</span>
                </div>
                <div className="relative flex-1 sm:w-52 bg-surface-container-low rounded-xl px-space-sm py-2 flex items-center justify-between cursor-pointer">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">domain</span>
                  <select className="w-full bg-transparent border-0 outline-none font-label-md text-label-md text-on-surface cursor-pointer pr-4 appearance-none">
                    <option value="all">All Industry Sectors</option>
                    {["Information Technology", "Development and NGO", "Banking and Insurance", "Engineering and Construction", "Healthcare and Medical", "Government"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[16px] text-outline pointer-events-none absolute right-2">expand_more</span>
                </div>
                <button className="bg-primary text-on-primary px-space-md py-2.5 rounded-xl font-label-md text-label-md font-bold hover:bg-primary-container transition-all shadow-sm flex items-center justify-center gap-1 flex-shrink-0">
                  <span className="material-symbols-outlined text-[18px]">tune</span>
                  <span className="hidden md:inline">Filter</span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-space-xs flex-wrap pt-space-xs overflow-x-auto pb-1 scrollbar-none">
              <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-bold mr-1">Popular:</span>
              {["Fresh Graduate", "UN / INGO", "Bole Sub-City", "Remote / Hybrid", "Closing in <72h"].map((q) => (
                <button key={q} type="button" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors shadow-xs">{q}</button>
              ))}
              <button type="button" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant shadow-xs ml-auto">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                <span>Zero-Fee Verified (100%)</span>
              </button>
            </div>
          </section>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-space-md order-2 lg:order-1">
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between pb-space-xs">
                  <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px] text-primary">payments</span>
                    Monthly Compensation
                  </span>
                </div>
                <div className="flex flex-col gap-2 pt-1 font-body-sm text-body-sm text-on-surface-variant">
                  {["Entry (< 25,000 ETB)", "25,000 – 50,000 ETB", "50,000 – 100,000 ETB", "Senior (100k+ ETB)"].map((l, i) => (
                    <label key={l} className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${i === 1 ? "bg-surface-container-low font-medium text-on-surface" : "hover:bg-surface-container-low"}`}>
                      <div className="flex items-center gap-space-xs">
                        <input type="checkbox" className="w-4 h-4 rounded text-primary accent-primary" defaultChecked={i === 1} />
                        <span>{l}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px] text-secondary">send</span>
                    Live Telegram Ingest
                  </span>
                  <span className="text-[10px] bg-primary-fixed text-on-primary-fixed-variant px-1.5 py-0.5 rounded-full font-semibold">Verified</span>
                </div>
                <p className="font-body-sm text-[12px] text-outline leading-tight">Filter jobs ingested from specific community channels and official enterprise bots.</p>
                <div className="flex flex-col gap-1.5 pt-1">
                  {["@SafaricomEthioCareers", "@CBEOfficial_jobs", "@EthioJobsOfficial", "@UNJobsEthiopia"].map((c) => (
                    <label key={c} className="flex items-center justify-between p-1.5 rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded text-primary accent-primary" defaultChecked />
                        <span className="font-label-sm text-label-sm text-on-surface">{c}</span>
                      </div>
                      <span className="material-symbols-outlined text-secondary text-[16px]">verified</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-primary-container text-on-primary rounded-2xl p-space-md shadow-sm relative overflow-hidden flex flex-col gap-space-xs">
                <div className="absolute -right-4 -bottom-4 opacity-10 text-on-primary pointer-events-none">
                  <span className="material-symbols-outlined text-[120px]">verified_user</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary-fixed text-[24px]">verified</span>
                  <h3 className="font-headline-sm text-[16px] font-bold text-white tracking-tight">Zero-Fee Guarantee</h3>
                </div>
                <p className="font-body-sm text-[12px] text-on-primary-container leading-relaxed">
                  EthioSeraHub strictly bans and filters fraudulent agencies asking for payment, registration fees, or airtime cards.
                </p>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-xs">
                <span className="font-headline-sm text-[14px] font-bold text-on-surface flex items-center justify-between">
                  <span>Top Sectors This Week</span>
                  <span className="text-primary font-bold text-xs">+14% Growth</span>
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
                  <span className="text-on-surface font-bold">{allJobs.length} Verified Vacancies</span>
                  <span className="text-outline-variant">•</span>
                  <span className="text-on-surface-variant">Live feed</span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span className="text-outline font-label-sm text-label-sm">Sort by:</span>
                  <select className="bg-surface-container-low text-on-surface font-label-md text-label-md px-2.5 py-1 rounded-lg border-0 outline-none cursor-pointer">
                    <option value="newest">Newest Ingested (Live)</option>
                    <option value="deadline">Closing Soonest</option>
                    <option value="salary">Highest Compensation</option>
                  </select>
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
                    <div className="w-14 h-14 rounded-xl bg-surface-container-low flex items-center justify-center flex-shrink-0 overflow-hidden shadow-xs text-primary font-bold text-lg">
                      {(employer || "?").slice(0, 2).toUpperCase()}
                    </div>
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
                    Showing <strong className="text-on-surface font-semibold">{jobs.length}</strong> of {allJobs.length} positions (page {page} of {totalPages})
                  </span>
                  <nav className="flex items-center gap-1" aria-label="Pagination">
                    {page > 1 && (
                      <Link href={`/jobs?page=${page - 1}`} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Prev</Link>
                    )}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                      .map((p, idx, arr) => (
                        <span key={p} className="flex items-center gap-1">
                          {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-outline">…</span>}
                          <Link
                            href={`/jobs?page=${p}`}
                            className={`px-3 py-1.5 rounded-lg font-label-sm transition-colors ${p === page ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface hover:bg-surface-container"}`}
                          >
                            {p}
                          </Link>
                        </span>
                      ))}
                    {page < totalPages && (
                      <Link href={`/jobs?page=${page + 1}`} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Next</Link>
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