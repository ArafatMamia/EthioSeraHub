import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for EthioSeraHub, the Ethiopia-focused opportunities and intelligence platform.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Terms of Service</h1>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        By using EthioSeraHub you agree to these terms. The service aggregates publicly available jobs and news and links you to the original sources.
      </p>
      <h2 className="text-xl font-semibold mt-6 mb-2">Use of the service</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        You may browse and use the information for personal, non-commercial purposes. Do not misuse the service or attempt to disrupt it.
      </p>
      <h2 className="text-xl font-semibold mt-6 mb-2">Content ownership</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        All job listings and articles belong to their original publishers. EthioSeraHub is not the employer or publisher and does not guarantee accuracy, availability, or hiring outcomes.
      </p>
              <h2 className="text-xl font-semibold mt-6 mb-2">No fees</h2>
        <p className="mb-4" style={{ color: "var(--muted)" }}>
          EthioSeraHub never charges job seekers. Be cautious of any third party asking for payment in connection with a listing.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">Advertising</h2>
        <p className="mb-4" style={{ color: "var(--muted)" }}>
          The Site may display third-party advertising, including ads served by Google AdSense. Advertisers and advertising networks may use cookies and similar technologies as described in the Privacy Policy.
        </p>
        <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}