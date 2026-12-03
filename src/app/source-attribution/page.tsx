import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content & Source Attribution Policy",
  description: "How EthioSeraHub attributes jobs, news and other content to their original publishers and sources.",
  alternates: { canonical: "/source-attribution" },
};

export default function SourceAttributionPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Content & Source Attribution Policy</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        EthioSeraHub does not claim ownership of third-party content. Every job, tender, scholarship and news item displayed here originates from an external source, and we link to that source so you can read and apply on the publisher's own site.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">What we attribute</h2>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>The name of the source channel or publisher (for example, a Telegram channel or news outlet).</li>
        <li>The publication date, where available.</li>
        <li>A link to the original post or article.</li>
        <li>The verification status of the source.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">News summaries</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        News items show a short summary written to help readers decide whether to read the original article. The full article, including any analysis or opinion, belongs to the original publisher. We always link to the original article.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Job listings</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Job listings are condensed into structured fields. We do not reproduce the full original description as our own content. Requirements, qualifications and application steps should always be confirmed on the employer's or source's own page before applying.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Reporting a problem</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        If you believe content has been used or attributed incorrectly, or if a source link is wrong, please contact us with the page URL and the issue. We will review and correct it.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}