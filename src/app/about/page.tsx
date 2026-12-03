import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "About EthioSeraHub: an Ethiopia-focused opportunities and intelligence platform that aggregates, attributes and explains jobs, tenders, scholarships and news.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">About Us</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Welcome to <strong>EthioSeraHub — Opportunities. News. Everything That Matters.</strong>
      </p>

      <p className="mb-4" style={{ color: "var(--muted)" }}>
        EthioSeraHub is an Ethiopia-focused jobs, opportunities and news aggregation platform designed to make important information easier to discover and access.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We bring information from different sources, including websites, Telegram channels and other online platforms, into one convenient destination.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Our goal is to help people spend less time searching across multiple platforms and more time discovering opportunities that matter to them.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">What We Offer</h2>
      <p className="mb-2" style={{ color: "var(--muted)" }}>
        EthioSeraHub helps users discover:
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Job vacancies across different industries.</li>
        <li>Internship opportunities.</li>
        <li>Scholarships and educational opportunities.</li>
        <li>Tenders and procurement announcements.</li>
        <li>Calls for applications and other opportunities.</li>
        <li>Important news and updates.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Our Mission</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Our mission is to improve access to jobs, opportunities and important information by organizing scattered online information into one accessible platform.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Our Vision</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We envision a platform where people in Ethiopia can easily discover relevant opportunities and stay informed without having to search through countless websites, social media pages and Telegram channels.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">How We Work</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        EthioSeraHub collects and organizes publicly available information from different sources to make discovery more convenient.
      </p>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Where possible, we provide source information or links so users can visit the original publisher for further details and applications.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We are an aggregation platform, not necessarily the original publisher or provider of every listed opportunity. Users should always verify important details with the original source before applying or taking action.
      </p>

      <p className="mb-6" style={{ color: "var(--muted)" }}>
        EthioSeraHub is a product of <strong>EthioLabs</strong>, an independent digital product company building useful and accessible technology experiences.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Three content sources</h2>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li><strong>Direct employer submissions.</strong> Employers and recruiters post vacancies directly and freely. Submissions are reviewed before publication and labelled by origin and verification status.</li>
        <li><strong>Aggregated opportunities.</strong> Jobs are collected from Telegram channels, company websites and other job platforms, with every source attributed and linked to the original listing.</li>
        <li><strong>Original intelligence and research.</strong> We publish job market reports, salary insights, career guides and employment trends based on the data behind the platform.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">How listings are handled</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Each listing names its source and carries a source verification label. Listings that ask for recruitment fees, interview payments or airtime top-ups are flagged or removed, but automated checks cannot catch everything. Directly submitted jobs are reviewed before publication. Users should always verify details on the original publisher's page.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Contact and corrections</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        If you find an error, a broken link or a suspicious listing, please contact us. We review reports and correct or remove confirmed problems. See the Corrections Policy for details.
      </p>

      <p className="mb-8" style={{ color: "var(--muted)" }}>
        <strong>EthioSeraHub — Opportunities. News. Everything That Matters.</strong>
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}
