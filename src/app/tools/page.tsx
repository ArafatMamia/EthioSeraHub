import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free Online Tools for Ethiopians",
  description: "The free tools we actually recommend for Ethiopian job seekers, employers and students: CV building, salary tax, Ethiopian calendar, PDFs and QR codes.",
  alternates: { canonical: "/tools" },
};

const HULUM = "https://hulum-everthing.netlify.app";

type Tool = { name: string; description: string; url: string; icon: string };

const featured: Tool[] = [
  {
    name: "CV Builder",
    description: "Fill in your details and download a clean, printable CV as a PDF.",
    url: `${HULUM}/tools/cv-builder`,
    icon: "description",
  },
  {
    name: "Salary Tax Calculator",
    description: "Gross to take-home pay with Ethiopian income tax and pension.",
    url: `${HULUM}/tools/salary-tax-calculator`,
    icon: "payments",
  },
  {
    name: "Ethiopian ⇄ Gregorian Dates",
    description: "Convert any date between the Ethiopian and Gregorian calendars.",
    url: `${HULUM}/tools/ethiopian-calendar`,
    icon: "calendar_month",
  },
  {
    name: "Compress PDF",
    description: "Shrink a CV or scanned document before you email it.",
    url: `${HULUM}/tools/pdf-compressor`,
    icon: "picture_as_pdf",
  },
  {
    name: "QR Code Generator",
    description: "Turn a link, contact card or Wi-Fi password into a scannable code.",
    url: `${HULUM}/tools/qr-generator`,
    icon: "qr_code",
  },
  {
    name: "Interview Preparation",
    description: "Common questions with answer frameworks and STAR structure.",
    url: `${HULUM}/tools/interview-preparation`,
    icon: "question_answer",
  },
];

const audiences: {
  title: string;
  blurb: string;
  icon: string;
  category: string;
  tools: { name: string; url: string }[];
}[] = [
  {
    title: "Applying for a job",
    blurb: "Get the application pack right before you send it.",
    icon: "work",
    category: `${HULUM}/categories/jobs-career`,
    tools: [
      { name: "CV Builder", url: `${HULUM}/tools/cv-builder` },
      { name: "Cover Letter Generator", url: `${HULUM}/tools/cover-letter-generator` },
      { name: "Merge PDF", url: `${HULUM}/tools/pdf-merger` },
      { name: "Clean Copied Text", url: `${HULUM}/tools/clean-copied-text` },
    ],
  },
  {
    title: "Running a small business",
    blurb: "Invoices, quotes and the numbers behind them.",
    icon: "storefront",
    category: `${HULUM}/categories/business-tools`,
    tools: [
      { name: "Invoice Generator", url: `${HULUM}/tools/invoice-generator` },
      { name: "Quotation Generator", url: `${HULUM}/tools/quotation-generator` },
      { name: "VAT Calculator", url: `${HULUM}/tools/vat-calculator` },
      { name: "Profit Margin Calculator", url: `${HULUM}/tools/profit-margin-calculator` },
    ],
  },
  {
    title: "Studying or converting grades",
    blurb: "Grades, deadlines and references for coursework.",
    icon: "school",
    category: `${HULUM}/categories/education`,
    tools: [
      { name: "GPA & CGPA Calculator", url: `${HULUM}/tools/gpa-calculator` },
      { name: "Grade Calculator", url: `${HULUM}/tools/grade-calculator` },
      { name: "Citation Generator", url: `${HULUM}/tools/citation-generator` },
      { name: "Study Timetable Generator", url: `${HULUM}/tools/study-timetable` },
    ],
  },
];

const categories = [
  { name: "PDF & Documents", icon: "description", url: `${HULUM}/categories/document-tools` },
  { name: "Calculators & Finance", icon: "calculate", url: `${HULUM}/categories/calculators-finance` },
  { name: "Ethiopian Calendar", icon: "calendar_month", url: `${HULUM}/categories/ethiopian-calendar` },
  { name: "QR & Barcodes", icon: "qr_code", url: `${HULUM}/categories/qr-barcode` },
  { name: "Image Tools", icon: "image", url: `${HULUM}/categories/image-design` },
  { name: "Language & Typing", icon: "translate", url: `${HULUM}/categories/language-text` },
  { name: "Developer Tools", icon: "code", url: `${HULUM}/categories/developer-web` },
  { name: "Security & Privacy", icon: "security", url: `${HULUM}/categories/security-privacy` },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-space-xl px-margin py-space-lg">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl bg-primary p-space-lg text-on-primary shadow-xl sm:p-space-xl">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary-fixed/20 blur-3xl" />
          <div className="relative z-10 grid grid-cols-1 items-center gap-gutter lg:grid-cols-12">
            <div className="flex flex-col gap-space-sm lg:col-span-7">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-space-xs font-label-sm text-label-sm text-primary-fixed"
              >
                <Link href="/" className="flex items-center gap-1 transition-colors hover:text-white">
                  <span className="material-symbols-outlined text-[15px]">home</span>
                  <span>Home</span>
                </Link>
                <span className="text-primary-fixed/60">/</span>
                <span className="font-semibold text-white">Free Tools</span>
              </nav>
              <div className="inline-flex w-fit items-center gap-space-xs rounded-full bg-surface-container-lowest/15 px-space-md py-1 font-label-sm text-label-sm text-primary-fixed backdrop-blur-md">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                <span>Hand-picked, no signup, runs in your browser</span>
              </div>
              <h1 className="font-headline-xl text-headline-xl font-extrabold tracking-tight text-on-primary">
                The tools we actually recommend
              </h1>
              <p className="max-w-2xl font-body-lg text-body-lg text-on-primary-container">
                A short list instead of a directory dump: the free tools worth knowing when you are
                applying for work, running a business or studying in Ethiopia. Provided by HULUM,
                an independent tools platform.
              </p>
              <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                <a
                  href={HULUM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-space-xs rounded-xl bg-primary-fixed px-6 py-3 font-label-md text-label-md font-bold text-on-primary-fixed shadow-md transition-all hover:bg-white"
                >
                  <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                  <span>Browse all HULUM tools</span>
                </a>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-space-xs rounded-xl border border-surface-container-lowest/20 bg-surface-container-lowest/10 px-6 py-3 font-label-md text-label-md font-bold text-on-primary transition-all hover:bg-surface-container-lowest/20"
                >
                  <span className="material-symbols-outlined text-[20px]">work</span>
                  <span>See open vacancies</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-xl bg-surface-container-lowest/10 p-space-md backdrop-blur-md">
                <p className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-primary-fixed">
                  What is inside
                </p>
                <ul className="mt-space-sm flex flex-col gap-space-xs">
                  {[
                    "CV, cover letter and interview prep",
                    "Salary, VAT and margin calculators",
                    "Ethiopian / Gregorian date conversion",
                    "PDF and image clean-up before sending",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-space-xs font-body-sm text-body-sm text-on-primary-container">
                      <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-fixed">check_circle</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Featured */}
        <section className="flex flex-col gap-space-md">
          <div className="flex flex-wrap items-end justify-between gap-space-sm">
            <div>
              <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-secondary">
                Start here
              </span>
              <h2 className="mt-1 font-headline-lg text-headline-lg tracking-tight text-primary">
                Six tools that cover most of it
              </h2>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Everything opens on HULUM in a new tab.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tool) => (
              <a
                key={tool.url}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-xl bg-surface-container-lowest p-space-lg shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-space-sm flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-container text-primary transition-colors group-hover:bg-primary-fixed">
                    <span className="material-symbols-outlined text-[22px]">{tool.icon}</span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-outline transition-colors group-hover:text-primary">
                    arrow_outward
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">{tool.name}</h3>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{tool.description}</p>
                <span className="mt-space-sm inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold text-primary">
                  Open tool
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* By audience */}
        <section className="flex flex-col gap-space-md">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-secondary">
              By what you are doing
            </span>
            <h2 className="mt-1 font-headline-lg text-headline-lg tracking-tight text-primary">
              Pick the situation, not the category
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
            {audiences.map((group) => (
              <div
                key={group.title}
                className="flex flex-col rounded-xl bg-surface-container-lowest p-space-lg shadow-sm"
              >
                <div className="mb-space-sm flex h-10 w-10 items-center justify-center rounded-full bg-surface-container text-primary">
                  <span className="material-symbols-outlined text-[20px]">{group.icon}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">{group.title}</h3>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{group.blurb}</p>
                <ul className="mt-space-sm flex flex-col divide-y divide-outline-variant/60">
                  {group.tools.map((t) => (
                    <li key={t.url}>
                      <a
                        href={t.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-space-xs py-2 font-body-sm text-body-sm text-on-surface transition-colors hover:text-primary"
                      >
                        <span>{t.name}</span>
                        <span className="material-symbols-outlined text-[16px] text-outline">north_east</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={group.category}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-space-sm inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold text-primary"
                >
                  See the full list <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="flex flex-col gap-space-md">
          <div>
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-widest text-secondary">
              Everything else
            </span>
            <h2 className="mt-1 font-headline-lg text-headline-lg tracking-tight text-primary">
              Browse by category
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-space-sm sm:grid-cols-4">
            {categories.map((c) => (
              <a
                key={c.url}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-space-xs rounded-xl bg-surface-container-lowest px-space-md py-space-sm font-label-md text-label-md font-semibold text-on-surface shadow-sm transition-all hover:text-primary hover:shadow-md"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">{c.icon}</span>
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                <span className="material-symbols-outlined text-[16px] text-outline">north_east</span>
              </a>
            ))}
          </div>
        </section>

        {/* Transparency */}
        <section>
          <div className="flex items-start gap-space-md rounded-xl bg-surface-container-low p-space-lg">
            <span className="material-symbols-outlined mt-0.5 shrink-0 text-[22px] text-primary">shield</span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              <strong className="text-on-surface">These tools are provided by HULUM</strong>, an
              independent online tools platform. EthioSeraHub and HULUM are separate products:
              EthioSeraHub does not host, operate or store data for these tools, and selecting one
              opens HULUM in a new tab. Most HULUM tools run in your browser and do not upload your
              files.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
