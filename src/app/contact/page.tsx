import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact EthioSeraHub to report incorrect listings, submit opportunities, request corrections or ask questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Contact Us</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We'd love to hear from you!
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        At <strong>EthioSeraHub</strong>, we believe access to information becomes better when people can communicate, share feedback and report issues.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Whether you're a job seeker, employer, organization, opportunity provider or regular visitor, we're happy to hear from you.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">How We Can Help</h2>
      <p className="mb-2" style={{ color: "var(--muted)" }}>
        Contact us for:
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Reporting incorrect or outdated job listings.</li>
        <li>Submitting jobs and new opportunities.</li>
        <li>Recruitment services for employers, including vacancy intake and shortlists.</li>
        <li>CV writing, interview preparation and career support.</li>
        <li>Reporting broken links or source information.</li>
        <li>Scholarship, internship and tender announcements.</li>
        <li>News and information corrections.</li>
        <li>Partnership and promotional inquiries.</li>
        <li>Technical support and website issues.</li>
        <li>General questions and feedback.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Contact Information</h2>
      <ul className="space-y-2 mb-6" style={{ color: "var(--muted)" }}>
        <li>
          <strong>Website:</strong>{" "}
          <a href="https://ethioserahub.netlify.app" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
            ethioserahub.netlify.app
          </a>
        </li>
        <li>
          <strong>Email:</strong>{" "}
          <a href="mailto:contact@ethioserahub.com" className="text-primary hover:underline">
            contact@ethioserahub.com
          </a>
        </li>
        <li>
          <strong>Telegram:</strong>{" "}
          <a href="https://t.me/EthioSeraHubBot" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
            EthioSeraHubBot
          </a>
        </li>
        <li>
          <strong>Company:</strong> EthioLabs
        </li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Submit an Opportunity</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        If you represent an organization or want to share a job vacancy, scholarship, internship, tender or other opportunity, contact us with the announcement details and original source link.
      </p>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Please note that submitting information does not guarantee publication. Information may be reviewed before being listed.
      </p>

      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We appreciate your trust and support.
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
