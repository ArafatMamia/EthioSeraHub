import Link from "next/link";
import type { Metadata } from "next";
import PostJobTrigger from "@/components/PostJobTrigger";

export const metadata: Metadata = {
  title: "Recruitment Services",
  description:
    "A managed recruitment service for companies: we publish the vacancy, collect applications, screen candidates with AI assistance and deliver a shortlist.",
  alternates: { canonical: "/services" },
};

const mailto =
  "mailto:contact@ethioserahub.com?subject=Recruitment%20services%20enquiry";

const highlights = [
  { icon: "campaign", text: "You share the role, requirements and timeline." },
  { icon: "send", text: "We publish the vacancy and collect applications through an agreed channel." },
  { icon: "smart_toy", text: "AI-assisted screening compares applications with your stated criteria." },
  { icon: "verified_user", text: "A person reviews the results before you receive a shortlist." },
];

const overview = [
  { label: "Distribution Network", value: "Web + Verified Telegram" },
  { label: "Screening Method", value: "AI-Assisted + Human Review" },
  { label: "Deliverable", value: "Annotated Shortlist" },
];

const steps = [
  {
    step: "01",
    icon: "assignment",
    title: "Vacancy intake",
    body: "You send the job title, responsibilities, requirements, location, deadline and how candidates should apply. We confirm the scope in writing before work starts.",
  },
  {
    step: "02",
    icon: "campaign",
    title: "Publication and collection",
    body: "The vacancy is published on EthioSeraHub and promoted through our channels. Applications are collected through the channel agreed for that role.",
  },
  {
    step: "03",
    icon: "smart_toy",
    title: "AI-assisted screening",
    body: "Applications are assessed against the criteria you set. The AI helps sort and summarise evidence; it does not make the hiring decision.",
  },
  {
    step: "04",
    icon: "verified_user",
    title: "Human review and shortlist",
    body: "A person reviews the screening output, checks for obvious errors and gaps, and sends you a shortlist with a short rationale for each candidate.",
  },
];

export default function RecruitmentServicesPage() {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-space-xl px-margin py-space-lg">
        {/* Hero */}
        <section className="flex flex-col gap-space-lg pt-space-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-space-xs font-label-sm text-label-sm text-on-surface-variant"
          >
            <Link href="/" className="flex items-center gap-1 transition-colors hover:text-primary">
              <span className="material-symbols-outlined text-[15px]">home</span>
              <span>Home</span>
            </Link>
            <span className="text-outline-variant">/</span>
            <span className="font-semibold text-primary">Recruitment Services</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-gutter lg:grid-cols-12">
            <div className="flex flex-col gap-space-sm lg:col-span-7">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-fixed px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-on-primary-fixed shadow-sm">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-primary" />
                  MANAGED HIRING FOR EMPLOYERS
                </span>
              </div>
              <h1 className="font-headline-xl text-headline-xl font-extrabold tracking-tight text-on-surface">
                Recruitment Services
              </h1>
              <p className="max-w-2xl font-body-md text-body-md leading-relaxed text-on-surface-variant">
                A managed recruitment service for companies: we publish the vacancy, collect
                applications, screen candidates with AI assistance and deliver a shortlist.
              </p>
              <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                <PostJobTrigger className="inline-flex cursor-pointer items-center gap-space-xs rounded-xl bg-primary px-6 py-3 font-label-md text-label-md font-bold text-on-primary shadow-md transition-all hover:bg-primary-container">
                  <span className="material-symbols-outlined text-[20px]">post_add</span>
                  <span>Submit a Vacancy</span>
                </PostJobTrigger>
                <a
                  href={mailto}
                  className="inline-flex items-center gap-space-xs rounded-xl bg-surface-container-low px-6 py-3 font-label-md text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container"
                >
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                  <span>Contact Recruitment Team</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
                <div className="mb-space-md flex items-center justify-between border-b border-outline-variant pb-space-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-on-primary">
                      <span className="material-symbols-outlined text-[20px]">verified_user</span>
                    </div>
                    <div>
                      <div className="font-label-md text-label-md font-bold text-on-surface">
                        Employer Intake Desk
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        Addis Ababa &amp; Diaspora Channels
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-on-primary-fixed">
                    Active
                  </span>
                </div>
                <div className="flex flex-col gap-space-xs">
                  {overview.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-low p-space-sm"
                    >
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {row.label}
                      </span>
                      <span className="font-label-md text-label-md font-semibold text-primary">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What the service covers */}
        <section className="flex flex-col gap-space-lg">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-secondary">
              What the service covers
            </span>
            <h2 className="mt-1 font-headline-lg text-headline-lg tracking-tight text-primary">
              A managed process, not just a listing
            </h2>
            <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">
              You keep the hiring decision. We handle publication, collection and the first pass
              over applications.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
            {highlights.map((item) => (
              <div
                key={item.text}
                className="flex items-start gap-space-sm rounded-xl bg-surface-container-lowest p-space-lg shadow-sm"
              >
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-[22px] text-primary">
                  {item.icon}
                </span>
                <p className="font-body-md text-body-md font-medium text-on-surface">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process */}
        <section className="flex flex-col gap-space-lg">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-secondary">
              The process
            </span>
            <h2 className="mt-1 font-headline-lg text-headline-lg tracking-tight text-primary">
              How Our Managed Recruitment Works
            </h2>
            <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">
              Four steps from intake to shortlist, with the scope and any fees agreed in writing
              first.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <article
                key={s.step}
                className="flex flex-col rounded-xl bg-surface-container-lowest p-space-lg shadow-sm"
              >
                <div className="mb-space-sm flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-primary">
                    <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                  </div>
                  <span className="font-label-sm text-label-sm font-bold text-outline">
                    {s.step}
                  </span>
                </div>
                <h3 className="mb-space-xs font-headline-sm text-headline-sm font-bold text-on-surface">
                  {s.title}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{s.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="pb-space-lg" id="intake-cta">
          <div className="relative overflow-hidden rounded-xl bg-primary p-space-xl text-center text-on-primary shadow-xl">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary-fixed/20 blur-3xl" />
            <div className="relative z-10 mx-auto max-w-3xl">
              <div className="mb-space-md inline-flex items-center gap-space-xs rounded-full bg-surface-container-lowest/15 px-space-md py-1 font-label-sm text-label-sm text-primary-fixed backdrop-blur-md">
                <span>For employers</span>
                <span>•</span>
                <span>Scope agreed in writing</span>
              </div>
              <h2 className="font-headline-xl text-headline-xl font-extrabold tracking-tight text-on-primary">
                Ready to start a managed recruitment request?
              </h2>
              <p className="mx-auto mt-space-md max-w-2xl font-body-lg text-body-lg text-on-primary-container">
                Share your role details and timeline with our team to begin vacancy intake and
                candidate screening.
              </p>
              <div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-sm">
                <a
                  href={mailto}
                  className="inline-flex items-center gap-space-xs rounded-xl bg-primary-fixed px-8 py-3.5 font-label-md text-label-md font-bold text-on-primary-fixed shadow-md transition-all hover:bg-white"
                >
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                  <span>Start Vacancy Intake</span>
                </a>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-space-xs rounded-xl border border-surface-container-lowest/20 bg-surface-container-lowest/10 px-8 py-3.5 font-label-md text-label-md font-bold text-on-primary transition-all hover:bg-surface-container-lowest/20"
                >
                  <span className="material-symbols-outlined text-[20px]">work</span>
                  <span>See the live job feed</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
