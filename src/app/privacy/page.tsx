import Link from "next/link";

export const metadata = { title: "Privacy Policy — EthioSeraHub" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        EthioSeraHub aggregates publicly available job and news content from original sources. We do not collect personal data beyond what is needed to operate the service.
      </p>
      <h2 className="text-xl font-semibold mt-6 mb-2">Information we collect</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We may store basic usage data (such as pages visited) and any preferences you save locally in your browser, like followed sources. No account or login is required to browse.
      </p>
      <h2 className="text-xl font-semibold mt-6 mb-2">Third-party content</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Listings and articles belong to their original publishers. Applying or reading the full story happens on the source's own site, which has its own privacy practices.
      </p>
      <h2 className="text-xl font-semibold mt-6 mb-2">Contact</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Questions about this policy can be sent through the contact options on the site.
      </p>
      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}