import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Corrections Policy",
  description: "How to report errors on EthioSeraHub and how corrections are handled.",
  alternates: { canonical: "/corrections" },
};

export default function CorrectionsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Corrections Policy</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We aim for accuracy, but aggregated information can be incomplete or out of date. This policy explains how to report a problem and how we handle it.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Reporting an error</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        If you find an incorrect job listing, a wrong source link, an outdated deadline, a factual error in a summary, or a broken page, please contact us with the page URL and a short description of the issue.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">How we respond</h2>
      <ul className="list-disc pl-6 mb-6 space-y-1" style={{ color: "var(--muted)" }}>
        <li>We review the report against the original source.</li>
        <li>If the information is wrong, we correct or remove it.</li>
        <li>Where a correction changes the meaning of a published item, we note the change on the page.</li>
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Limits</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We rely on publicly available sources and cannot guarantee that every listing is current or accurate. For authoritative details, always refer to the original publisher.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}