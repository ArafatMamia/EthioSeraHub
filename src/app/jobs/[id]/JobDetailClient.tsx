"use client";
import { useState } from "react";
import { jobEmployer, jobSourceLabel, type Job } from "@/data/jobs";
import Countdown from "@/components/Countdown";
import Link from "next/link";

export default function JobDetailClient({ job, similar, timeLeft }: { job: Job; similar: Job[]; timeLeft: string }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [clName, setClName] = useState("");
  const [clExp, setClExp] = useState("");
  const [clSkills, setClSkills] = useState("");
  const [clText, setClText] = useState("");
  const employer = jobEmployer(job);
  const source = jobSourceLabel(job);

  const applyUrl = job.applicationLink || (job.source && job.source.includes(".") ? `https://${job.source}` : "");

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        <div className="max-w-[1440px] mx-auto px-margin py-space-lg">
          <div className="flex flex-col w-full">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
              <nav className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant flex-wrap">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
                <Link href="/jobs" className="hover:text-primary transition-colors">Find Jobs</Link>
                <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
                <span className="text-on-surface-variant">{job.category}</span>
                <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
                <span className="text-primary font-semibold truncate max-w-xs md:max-w-md">{job.title}</span>
              </nav>
              <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1 rounded-xl">
                <span className="material-symbols-outlined text-secondary text-[16px]">verified_user</span>
                <span className="font-calendar-dual text-calendar-dual text-on-surface-variant">Civic Registry ID: <span className="font-semibold text-primary">{job.id.toUpperCase()}</span></span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              {/* LEFT COLUMN */}
              <div className="lg:col-span-8 flex flex-col gap-space-md">
                {/* Job Header Card */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-space-md pb-space-md">
                    <div className="flex items-start gap-space-md">
                      <div>
                        <div className="flex items-center gap-space-xs flex-wrap mb-1">
                          <span className="font-label-md text-label-md text-primary font-bold">{employer || "Employer not stated"}</span>
                          {job.verified && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-label-sm bg-secondary-fixed text-on-secondary-fixed font-semibold">
                              <span className="material-symbols-outlined text-[12px] mr-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span> Source verified
                            </span>
                          )}
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-label-sm bg-surface-container text-on-surface-variant font-semibold">
                            {job.listingOrigin === "submitted" || job.source === "EthioSeraHub Submissions"
                              ? "Directly submitted"
                              : "Sourced from external platform"}
                          </span>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-label-sm bg-surface-container text-on-surface-variant font-semibold">
                            {job.employerVerified ? "Employer verified" : "Employer unverified"}
                          </span>
                          <span className="text-outline-variant">•</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">Published {job.published}</span>
                        </div>
                        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">{job.title}</h1>
                        <div className="flex items-center gap-space-sm flex-wrap text-on-surface-variant font-body-sm text-body-sm mt-1">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px] text-secondary">location_on</span>
                            {job.location} ({job.region})
                          </span>
                          <span className="text-outline-variant">•</span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-surface-container text-primary-container font-medium text-[11px]">{job.arrangement}</span>
                          <span className="text-outline-variant">•</span>
                          <span className="flex items-center gap-1 text-on-primary-fixed-variant font-medium">
                            <span className="material-symbols-outlined text-[15px]">send</span> via {source}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-end justify-between gap-2 flex-shrink-0">
                      <div className="bg-surface-container-low px-space-sm py-1 rounded-lg text-left">
                        <div className="font-calendar-dual text-calendar-dual text-on-surface-variant">Closing Date</div>
                        <div className="font-calendar-dual text-calendar-dual text-primary-container font-bold">{job.deadline || "Not listed"}</div>
                      </div>
                      <button className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 font-label-sm text-label-sm" type="button">
                        <span className="material-symbols-outlined text-[18px]">bookmark_add</span>
                        <span className="hidden sm:inline">Bookmark</span>
                      </button>
                    </div>
                  </div>

                  {/* Verification Trust Banner */}
                  <div className="rounded-xl p-space-md bg-primary-container text-on-primary shadow-sm flex items-start gap-space-md">
                    <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-label-md text-label-md font-bold tracking-wide uppercase text-primary-fixed">Source information</span>
                        {job.verified && <span className="text-primary-fixed-dim text-[11px] font-label-sm">• Cross-validated</span>}
                      </div>
                      <p className="font-body-sm text-body-sm text-on-primary mt-0.5 leading-snug">
                        Listing collected from <span className="font-semibold underline decoration-primary-fixed">{source}</span>. Check the original source for current requirements and any fees.
                      </p>
                    </div>
                  </div>

                  {/* Key Specs 4-Box */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm mt-space-md">
                    <div className="bg-surface-container-low rounded-xl p-space-md">
                      <div className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span className="material-symbols-outlined text-[16px] text-secondary">payments</span> Salary
                      </div>
                      <div className="font-headline-sm text-[16px] leading-tight font-bold text-on-surface">{job.salary || "Negotiable"}</div>
                    </div>
                    <div className="bg-surface-container-low rounded-xl p-space-md">
                      <div className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span className="material-symbols-outlined text-[16px] text-primary">history_edu</span> Experience
                      </div>
                      <div className="font-headline-sm text-[16px] leading-tight font-bold text-on-surface">{job.experience}</div>
                      <div className="font-body-sm text-[11px] text-on-surface-variant mt-1">{job.education}</div>
                    </div>
                    <div className="bg-surface-container-low rounded-xl p-space-md">
                      <div className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span className="material-symbols-outlined text-[16px] text-primary-fixed-dim">work</span> Contract
                      </div>
                      <div className="font-headline-sm text-[16px] leading-tight font-bold text-on-surface">{job.employmentType}</div>
                      <div className="font-body-sm text-[11px] text-on-surface-variant mt-1">{job.arrangement}</div>
                    </div>
                    <div className="bg-error-container text-on-error-container rounded-xl p-space-md">
                      <div className="flex items-center gap-1 font-label-sm text-label-sm text-tertiary-container mb-1">
                        <span className="material-symbols-outlined text-[16px]">alarm</span> Time Left
                      </div>
                      <div className="font-headline-sm text-[16px] leading-tight font-bold text-on-error-container tabular-nums">
                        <Countdown deadline={job.deadline} initial={timeLeft} />
                      </div>
                      <div className="font-body-sm text-[11px] text-on-error-container mt-1 font-semibold">Deadline: {job.deadline || "not listed"}</div>
                    </div>
                  </div>
                </div>

                {/* Description Card */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-lg">
                  <section>
                    <div className="flex items-center gap-2 mb-space-sm">
                      <span className="h-5 w-1.5 bg-primary-container rounded-full" />
                      <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">About the Role</h2>
                    </div>
                    {job.description ? (
                      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">
                        {job.description}
                      </p>
                    ) : (
                      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                        {job.title}{employer ? ` at ${employer}` : ""}. {job.location ? `Location: ${job.location}.` : ""} {job.experience ? `Experience level: ${job.experience}.` : ""} {job.education ? `Education: ${job.education}.` : ""}
                      </p>
                    )}
                  </section>

                  {job.responsibilities?.length ? (
                    <section>
                      <div className="flex items-center gap-2 mb-space-sm">
                        <span className="h-5 w-1.5 bg-secondary rounded-full" />
                        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Key Responsibilities</h2>
                      </div>
                      <ul className="space-y-space-sm font-body-md text-body-md text-on-surface-variant">
                        {job.responsibilities.map((r, i) => (
                          <li key={i} className="flex items-start gap-space-sm">
                            <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">check_circle</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  <section>
                    <div className="flex items-center gap-2 mb-space-sm">
                      <span className="h-5 w-1.5 bg-primary-container rounded-full" />
                      <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Qualifications &amp; Requirements</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      <div className="bg-surface-container-low rounded-xl p-space-md">
                        <div className="font-label-md text-label-md font-bold text-primary mb-2 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">school</span> Education &amp; Experience
                        </div>
                        <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant">
                          {job.requirements?.map((r, i) => <li key={i}>• {r}</li>)}
                        </ul>
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-space-md">
                        <div className="font-label-md text-label-md font-bold text-primary mb-2 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">verified</span> Skills
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {job.skills?.map((s, i) => <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-surface-container-lowest text-on-surface">{s}</span>)}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Source Proof */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm" id="raw-proof">
                  <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                    <div className="flex items-center gap-space-xs">
                      <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-primary-container">
                        <span className="material-symbols-outlined text-[16px]">fingerprint</span>
                      </div>
                      <div>
                        <h3 className="font-headline-sm text-[16px] text-on-surface font-bold">Source record</h3>
                        <p className="font-body-sm text-[12px] text-on-surface-variant">Details captured from the original source</p>
                      </div>
                    </div>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-semibold">Status: Listed</span>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-space-md font-mono text-[13px] text-on-surface">
                    <div className="flex items-center justify-between pb-2 mb-2">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs">
                          {(employer || "?").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-label-md text-label-md font-bold text-on-surface flex items-center gap-1 font-sans">
                            {employer || "Employer not stated"}
                            <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                          </div>
                          <div className="font-label-sm text-[11px] text-on-surface-variant font-sans">via {source}</div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-surface-container-lowest rounded-lg p-space-md text-on-surface space-y-2 leading-relaxed">
                      <p className="font-bold text-primary font-sans text-sm">{job.title}</p>
                      <p className="text-xs text-on-surface-variant font-sans">
                        <strong>Ref:</strong> {job.id}<br />
                        <strong>Category:</strong> {job.category}<br />
                        <strong>Employment:</strong> {job.employmentType}<br />
                        <strong>Deadline:</strong> {job.deadline}
                      </p>
                      <p className="text-xs text-on-surface-variant font-sans">Apply via original source: {source}. EthioSeraHub is not the employer's recruitment system.</p>
                    </div>
                  </div>
                  <div className="mt-space-md grid grid-cols-1 sm:grid-cols-3 gap-space-sm text-xs font-body-sm">
                    <div className="bg-surface-container-low p-2 rounded-lg">
                      <span className="text-on-surface-variant block">Listed via:</span>
                      <span className="font-mono text-on-surface font-semibold text-[11px]">{source}</span>
                    </div>
                    <div className="bg-surface-container-low p-2 rounded-lg">
                      <span className="text-on-surface-variant block">Verified:</span>
                      <span className="text-primary-container font-semibold">{job.verified ? "Yes" : "No"}</span>
                    </div>
                    <div className="bg-surface-container-low p-2 rounded-lg">
                      <span className="text-on-surface-variant block">Published:</span>
                      <span className="text-on-surface font-semibold">{job.published}</span>
                    </div>
                  </div>
                </div>

                {/* Similar Jobs */}
                {similar.length > 0 && (
                  <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
                    <div className="flex items-center justify-between mb-space-md">
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Similar Roles</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">Curated matching openings</p>
                      </div>
                      <Link href="/jobs" className="font-label-md text-label-md text-primary font-semibold hover:underline flex items-center gap-1">
                        Browse more <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      {similar.map((j) => (
                        <Link key={j.id} href={`/jobs/${j.id}`} className="bg-surface-container-low rounded-xl p-space-md hover:bg-surface-container transition-all flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-xs text-on-surface-variant mb-1 font-body-sm">
                              <span className="font-medium text-primary">{jobEmployer(j) || "Employer not stated"}</span>
                              <span>Deadline: {j.deadline}</span>
                            </div>
                            <h4 className="font-headline-sm text-[16px] font-bold text-on-surface hover:text-primary">{j.title}</h4>
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2">{j.location} • {j.arrangement}</p>
                          </div>
                          <div className="flex items-center justify-between mt-space-md pt-space-xs">
                            <span className="font-label-sm text-label-sm font-bold text-on-surface">{j.salary || "—"}</span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-primary text-[11px] font-label-sm font-semibold">via {jobSourceLabel(j)}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT SIDEBAR */}
              <div className="lg:col-span-4 flex flex-col gap-space-md">
                {/* Action box */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm sticky top-28">
                  <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                    <div className="flex items-center gap-1 font-label-md text-label-md text-on-surface font-bold">
                      <span className="material-symbols-outlined text-secondary text-[20px]">bolt</span>
                      Quick Application Engine
                    </div>
                    <span className="font-calendar-dual text-calendar-dual px-2 py-0.5 rounded bg-surface-container-low text-on-surface-variant">Direct Intake</span>
                  </div>
                  <div className="space-y-space-sm">
                    {applyUrl && (
                      <a className="w-full flex items-center justify-center gap-space-xs py-3 px-space-md rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-bold shadow-sm hover:bg-primary transition-all text-center" href={applyUrl} target="_blank" rel="noopener noreferrer">
                        <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                        Apply at Source
                      </a>
                    )}
                    <button className="w-full flex items-center justify-between p-space-sm rounded-xl bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors" type="button" onClick={() => setModalOpen(true)}>
                      <span className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-secondary">auto_awesome</span>
                        <span>Draft AI Cover Letter</span>
                      </span>
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-space-sm mt-space-md pt-space-md">
                    <button className="flex items-center justify-center gap-1 py-2 px-space-sm rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors" type="button">
                      <span className="material-symbols-outlined text-[16px]">bookmark_border</span> Save Job
                    </button>
                    <button className="flex items-center justify-center gap-1 py-2 px-space-sm rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors" type="button" onClick={() => { navigator.clipboard?.writeText(window.location.href); }}>
                      <span className="material-symbols-outlined text-[16px]">share</span> Share Post
                    </button>
                  </div>
                </div>

                {/* Company Intel */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
                  <div className="flex items-start gap-space-sm mb-space-md">
                    <div>
                      <h3 className="font-headline-sm text-[16px] text-on-surface font-bold leading-tight">{employer || "Employer not stated"}</h3>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{job.category}</span>
                      <div className="flex items-center gap-2 text-[11px] font-label-sm text-primary font-semibold mt-0.5">
                        <span>{job.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-space-xs font-body-sm text-body-sm py-space-sm">
                                            <div className="flex items-center justify-between text-on-surface-variant">
                      <span>Listed via</span>
                      <span className="font-semibold text-on-surface">{source}</span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant">
                      <span>Verified</span>
                      <span className="font-semibold text-primary-container">{job.verified ? "Yes" : "No"}</span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant">
                      <span>Language</span>
                      <span className="font-semibold text-on-surface">{job.language}</span>
                    </div>
                  </div>
                </div>

                {/* Job Alert Box */}
                <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
                  <div className="flex items-center gap-space-sm mb-space-sm">
                    <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">notifications_active</span>
                    </div>
                    <div>
                      <h4 className="font-headline-sm text-[15px] font-bold text-on-surface">Targeted Job Alert</h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Instant push to your Telegram</p>
                    </div>
                  </div>
                  <div className="space-y-space-sm">
                    <div className="bg-surface-container-low p-space-sm rounded-lg flex items-center justify-between">
                      <div className="text-xs font-body-sm">
                        <span className="font-bold text-on-surface block">{job.category} in {job.location}</span>
                        <span className="text-on-surface-variant text-[10px]">{employer || "Employer not stated"}</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input defaultChecked className="sr-only peer" type="checkbox" />
                        <div className="w-9 h-5 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-container" />
                      </label>
                    </div>
                    <div className="flex items-center gap-space-xs">
                      <div className="flex-1 bg-surface-container-low rounded-lg px-space-sm py-1.5 flex items-center">
                        <span className="font-body-sm text-on-surface-variant text-xs mr-1">@</span>
                        <input className="w-full bg-transparent border-none text-xs text-on-surface outline-none placeholder:text-outline font-body-sm" placeholder="your_telegram_handle" type="text" defaultValue="amanuel_cloud_et" />
                      </div>
                      <button className="px-space-md py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary-container transition-colors" type="button">Update</button>
                    </div>
                    <p className="font-body-sm text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-primary">security</span> End-to-end encrypted via official @EthioSeraBot
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Cover Letter Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/40 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
          <div className="bg-surface-container-lowest rounded-xl max-w-2xl w-full p-space-lg shadow-xl relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">AI Cover Letter Generator</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Calibrated for {employer || "this role"} • {job.title}</p>
                </div>
              </div>
              <button className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container" type="button" onClick={() => setModalOpen(false)}>
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex items-center gap-2 mb-space-md">
              <button className="px-space-md py-1 rounded-full bg-primary-container text-on-primary font-label-md text-label-md" type="button">English (Corporate)</button>
              <button className="px-space-md py-1 rounded-full bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container" type="button">አማርኛ (Amharic Formal)</button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input className="bg-surface-container-low rounded-lg px-3 py-2 text-sm outline-none" placeholder="Your full name" value={clName} onChange={(e) => setClName(e.target.value)} />
                <input className="bg-surface-container-low rounded-lg px-3 py-2 text-sm outline-none" placeholder="Years of experience (e.g. 4+)" value={clExp} onChange={(e) => setClExp(e.target.value)} />
              </div>
              <input className="w-full bg-surface-container-low rounded-lg px-3 py-2 text-sm outline-none" placeholder="Key skills (comma separated)" value={clSkills} onChange={(e) => setClSkills(e.target.value)} />
              <button
                className="px-space-md py-2 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors"
                type="button"
                onClick={() => {
                  const skills = (clSkills || (job.skills || []).join(", ")).trim();
                  const org = employer || job.organization || "the hiring team";
                  const text = `Dear Hiring Committee at ${org},\n\nI am writing to express my enthusiastic interest in the ${job.title} position. With ${clExp || "relevant"} years of experience and skills in ${skills || "the required areas"}, I am confident in my ability to contribute meaningfully to your team.\n\nI look forward to bringing my expertise to ${org} and supporting your goals in ${job.location}.\n\nSincerely,\n${clName || "[Your Full Name]"}\n${job.location}`;
                  setClText(text);
                }}
              >
                Generate
              </button>
              {clText && (
                <textarea className="w-full bg-surface-container-low rounded-xl p-3 text-sm font-mono leading-relaxed min-h-[220px] outline-none" value={clText} onChange={(e) => setClText(e.target.value)} />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-space-sm mt-space-lg pt-space-sm">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Tone:</span>
                <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-label-sm text-label-sm">Professional</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-space-md py-2 rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container" type="button" onClick={() => { navigator.clipboard?.writeText(clText || ""); }}>Copy Text</button>
                <button className="px-space-md py-2 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary" type="button">Export PDF</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}