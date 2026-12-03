import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Job Verification Policy",
  description: "How EthioSeraHub marks sources as verified and flags listings that may be fraudulent.",
  alternates: { canonical: "/job-verification" },
};

export default function JobVerificationPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Job Verification Policy</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        EthioSeraHub helps job seekers in Ethiopia find vacancies and avoid common recruitment scams. This page explains what our verification labels mean and what they do not mean.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Source verification</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        A source is marked "verified" when we have confirmed that the channel, board or publisher is the organisation it claims to be. This is a check on the source's identity, not a guarantee that every listing it posts is genuine or still open.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Listing-level checks</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We apply automated checks to incoming listings, including:
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Detecting language that asks for registration fees, interview payments, airtime top-ups or other money.</li>
        <li>Detecting duplicate or near-duplicate postings across sources.</li>
        <li>Removing listings whose application deadline has passed.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">What we cannot guarantee</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Automated checks reduce risk but cannot catch every fraudulent listing, and they cannot confirm that an employer will actually hire. Always verify a vacancy on the employer's official website or by contacting the organisation directly before paying anything or sharing sensitive personal information.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Reporting a suspicious listing</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        If you find a listing that asks for payment, looks misleading or appears fraudulent, please contact us with the listing URL. We review reports and remove or flag confirmed problems.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}