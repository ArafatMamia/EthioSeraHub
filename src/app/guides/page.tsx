import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career Guides",
  description: "Practical guides for Ethiopian job seekers: avoiding scams, writing CVs, preparing for interviews, understanding tenders and scholarships, and applying with confidence.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Career Guides</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Short, practical guides for job seekers in Ethiopia. These are written by the EthioSeraHub team and are not tied to any specific employer or listing. They are based on common patterns we see in Ethiopian recruitment and on feedback from job seekers.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">How to spot a job scam</h2>
      <p className="mb-3" style={{ color: "var(--muted)" }}>
        Recruitment scams are common in every labour market, and Ethiopia is no exception. Scammers often copy real job titles and employer names to look legitimate. The following checks reduce, but do not eliminate, the risk.
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Any request for a registration fee, interview payment, airtime top-up or "processing charge" is a red flag. Legitimate employers do not charge applicants.</li>
        <li>Be cautious of offers that arrive only through chat apps, with no verifiable employer website or official email address.</li>
        <li>Check that the employer's name matches an organisation you can find independently, and that the contact email uses the organisation's own domain.</li>
        <li>Never share your national ID, bank details, passwords or one-time codes during an application.</li>
        <li>When in doubt, apply through the employer's official careers page instead of a forwarded link.</li>
        <li>Search the organisation's name together with words like "scam" or "fraud" before paying anything or sharing documents.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Writing a CV that gets read</h2>
      <p className="mb-3" style={{ color: "var(--muted)" }}>
        Recruiters often spend only a short time on each CV. A clear, honest and relevant CV is more useful than a long one.
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Keep it to one or two pages and use a simple layout that reads well on a phone.</li>
        <li>Start with a short summary of who you are and what you are looking for.</li>
        <li>List experience in reverse chronological order, with dates, employer, role and two or three achievements.</li>
        <li>Quantify achievements where you can, for example "reduced processing time by 20%".</li>
        <li>Match your skills and keywords to the job description, but do not claim skills you do not have.</li>
        <li>Include education, certifications and languages, and keep contact details current.</li>
        <li>Save and send as PDF unless the employer asks for a different format.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Application checklist</h2>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Read the full job description and confirm you meet the stated requirements.</li>
        <li>Note the deadline, required documents and how to apply.</li>
        <li>Prepare an up-to-date CV tailored to the role.</li>
        <li>Gather supporting documents: certificates, references, portfolio or transcripts.</li>
        <li>Apply through the link provided by the employer or the original source.</li>
        <li>Keep a copy of what you submitted and any confirmation message.</li>
        <li>Follow up only if the posting invites it, and not before the closing date.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Interview preparation</h2>
      <p className="mb-3" style={{ color: "var(--muted)" }}>
        Preparation reduces anxiety and helps you present your experience clearly.
      </p>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>Research the organisation, its services and recent news.</li>
        <li>Review the job description and prepare examples of your experience using the situation-task-action-result format.</li>
        <li>Prepare answers to common questions: strengths, weaknesses, motivation, and salary expectations.</li>
        <li>Prepare two or three questions to ask the interviewers.</li>
        <li>Plan your route and arrive on time, dressed appropriately for the workplace.</li>
        <li>Bring copies of your CV and documents, and a notebook.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Understanding tenders and public procurement</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Tenders are invitations to bid for work from public bodies or organisations. They usually require specific documents, deadlines and eligibility criteria. Read the full tender document, note the submission method and deadline, and check whether you meet the technical and financial requirements before investing time in a bid. Late or incomplete submissions are usually disqualified regardless of quality.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Scholarships and study opportunities</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Scholarship announcements often require academic transcripts, recommendation letters and a personal statement. Start gathering documents early, check eligibility carefully, and apply only through the official channel named in the announcement. Be cautious of any scholarship that asks for a payment or registration fee.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Remote and hybrid work</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Remote roles require reliable internet, a suitable workspace and clear communication. Before applying, confirm the time zone, working hours, equipment provision and payment method. For cross-border roles, check tax and contract arrangements.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Using EthioSeraHub responsibly</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        Listings on EthioSeraHub are collected from public sources and labelled by origin and source verification status. Always confirm details, deadlines and application steps on the original publisher's page before applying. Report suspicious or incorrect listings so they can be reviewed.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}