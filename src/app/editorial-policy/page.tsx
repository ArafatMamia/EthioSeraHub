import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description: "How EthioSeraHub selects, summarizes, attributes and corrects the jobs, tenders, scholarships and news it displays.",
  alternates: { canonical: "/editorial-policy" },
};

export default function EditorialPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Editorial Policy</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        EthioSeraHub is an aggregation and explanation platform. We collect publicly available information about Ethiopian jobs, tenders, scholarships and news, then add structure, context and links back to the original sources. This policy explains how that work is done and where its limits are.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">What we publish</h2>
      <p className="mb-3" style={{ color: "var(--muted)" }}>
        EthioSeraHub combines three content sources:
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li><strong>Direct employer submissions</strong> — vacancies posted freely by employers and recruiters, reviewed before publication.</li>
        <li><strong>Aggregated opportunities</strong> — jobs collected from Telegram channels, company websites and other job platforms, attributed to their source.</li>
        <li><strong>Original intelligence and research</strong> — job market reports, salary insights, career guides and employment trends based on the data behind the platform.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">How we handle aggregated content</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We do not reproduce full external articles or full job descriptions as our own work. Listings are condensed into structured fields (title, employer, location, deadline, summary) and every item links to its original source. News items display a short summary plus attribution and a link to the publisher.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Summaries are produced to help readers scan and decide whether to read the original. They are not a substitute for the original article or announcement.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Verification status</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Each source is marked as verified or unverified based on whether we have confirmed its identity and track record. A "verified" source label means we have checked that the channel or publisher is what it claims to be; it does not mean every individual listing has been independently confirmed.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We flag listings that ask for recruitment fees, airtime top-ups or other payments, but we cannot guarantee that every fraudulent listing is caught. See the Job Verification Policy for details.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Original content</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Guides, explainers and methodology pages on this site are written by the EthioSeraHub team. We do not fabricate statistics, testimonials, research findings or verification results. Where numbers are shown (such as counts of listings or sources), they come from the live data behind the site.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Corrections</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        If you find an error, outdated information or a broken link, please contact us. We review and correct confirmed issues and record them in our corrections log. See the Corrections Policy.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}