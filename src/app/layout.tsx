import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SWRegister from "@/components/SWRegister";
import InstallAppPopup from "@/components/InstallAppPopup";
import LanguageProvider from "@/components/LanguageProvider";
import LanguageScript from "@/components/LanguageScript";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeScript from "@/components/ThemeScript";

export const metadata: Metadata = {
  metadataBase: new URL("https://ethioserahub.netlify.app"),
  title: {
    default: "EthioSeraHub — Ethiopia's Opportunities & Intelligence Platform",
    template: "%s — EthioSeraHub",
  },
  description: "EthioSeraHub aggregates, attributes and explains Ethiopian job vacancies, tenders, scholarships and news, with source links and a published verification policy.",
  manifest: "/manifest.json",
  openGraph: {
    siteName: "EthioSeraHub",
    type: "website",
    locale: "en_ET",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#1d6b4a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "EthioSeraHub",
              url: "https://ethioserahub.netlify.app",
              description: "Ethiopia's opportunities and intelligence platform: jobs, tenders, scholarships and news, with source attribution and a published verification policy.",
              parentOrganization: { "@type": "Organization", name: "EthioLabs" },
            }),
          }}
        />
        <LanguageScript />
        <ThemeScript />
        <link rel="manifest" href="/manifest.json" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300..700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. cz-shortcut-listen) inject body attributes before React hydrates. */}
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <ThemeProvider>
          <LanguageProvider>
            <Header />
            <SWRegister />
            <InstallAppPopup />
            <main className="flex-1">{children}</main>
            <Footer />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
