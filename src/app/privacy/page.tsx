import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for EthioSeraHub, covering data collection, cookies, advertising, third-party content and contact information.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        This Privacy Policy explains how EthioSeraHub ("we", "us", "our") handles information when you use ethioserahub.netlify.app (the "Site"). By using the Site you agree to this policy.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Information we collect</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We do not require an account to browse. We may collect basic technical information such as pages visited, browser type, device type, referring URL and approximate location derived from your IP address, for operating and improving the Site. Preferences you save (such as followed sources or saved items) are stored in your own browser's local storage and are not sent to us.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Cookies and similar technologies</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We and our partners may use cookies and similar technologies to store and read information on your device. Cookies are used to remember preferences, measure usage, and, where advertising is enabled, to show and measure ads.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Advertising</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We may display advertising on the Site, including ads served by Google AdSense and other third-party advertising networks. These vendors may use cookies to serve ads based on your prior visits to this Site or other sites. Google's use of advertising cookies enables it and its partners to serve ads based on your visit to this Site and/or other sites on the Internet. You can opt out of personalised advertising by visiting Google's Ads Settings, or you can opt out of a third-party vendor's use of cookies for personalised advertising by visiting www.aboutads.info. If you are in the EEA, UK or Switzerland, we will ask for your consent before serving personalised ads, in line with local requirements.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Third-party content</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Listings and articles belong to their original publishers. Applying, reading the full story or contacting an employer happens on the source's own site, which has its own privacy practices. We are not responsible for the privacy practices of those sites.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">User-submitted content</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Jobs submitted through the Site are reviewed before publication. We may store the information you provide in a submission in order to review, publish or reject it, and we may remove it at any time.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Data retention</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        We keep aggregated content and submission records for as long as they are useful to operate the Site. You may request deletion of information you submitted by contacting us.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Your choices</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        You can disable cookies in your browser settings, although some features may not work. You can opt out of personalised advertising as described above.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">Contact</h2>
      <p className="mb-4" style={{ color: "var(--muted)" }}>
        Questions about this policy can be sent to{" "}
        <a href="mailto:contact@ethioserahub.com" className="text-primary hover:underline">
          contact@ethioserahub.com
        </a>{" "}
        or through the contact options on the Site.
      </p>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}