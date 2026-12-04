"use client";

import Link from "next/link";
import PostJobTrigger from "./PostJobTrigger";
import { useI18n } from "./LanguageProvider";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t mt-16" style={{ borderColor: "var(--border)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3">
        <div>
          <div className="font-bold text-lg">EthioSeraHub</div>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {t.footer.blurb}
          </p>
        </div>
        <div>
          <div className="font-semibold mb-2">{t.footer.explore}</div>
          <ul className="space-y-1 text-sm" style={{ color: "var(--muted)" }}>
            <li><Link href="/jobs" className="hover:text-primary transition-colors">{t.footer.jobs}</Link></li>
            <li><Link href="/services" className="hover:text-primary transition-colors">Services</Link></li>
            <li><Link href="/services" className="hover:text-primary transition-colors">Recruitment Services</Link></li>
            <li><Link href="/guides" className="hover:text-primary transition-colors">Career Services</Link></li>
            <li><Link href="/news" className="hover:text-primary transition-colors">{t.footer.news}</Link></li>
            <li><Link href="/saved" className="hover:text-primary transition-colors">{t.footer.saved}</Link></li>
            <li><Link href="/sources" className="hover:text-primary transition-colors">{t.footer.sources}</Link></li>
            <li><Link href="/about" className="hover:text-primary transition-colors">{t.footer.about}</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">{t.footer.contact}</Link></li>
            <li><PostJobTrigger className="hover:text-primary transition-colors">{t.footer.postJob}</PostJobTrigger></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">{t.footer.trust}</div>
          <ul className="space-y-1 text-sm" style={{ color: "var(--muted)" }}>
            <li><Link href="/sources" className="hover:text-primary transition-colors">{t.footer.sourceTransparency}</Link></li>
            <li><Link href="/editorial-policy" className="hover:text-primary transition-colors">Editorial Policy</Link></li>
            <li><Link href="/source-attribution" className="hover:text-primary transition-colors">Source Attribution</Link></li>
            <li><Link href="/job-verification" className="hover:text-primary transition-colors">Job Verification</Link></li>
            <li><Link href="/corrections" className="hover:text-primary transition-colors">Corrections</Link></li>
            <li><Link href="/guides" className="hover:text-primary transition-colors">Career Guides</Link></li>
            <li><Link href="/tools" className="hover:text-primary transition-colors">Free Tools</Link></li>
            <li><Link href="/tenders" className="hover:text-primary transition-colors">Tenders &amp; Bids</Link></li>
            <li><Link href="/bid-scorer" className="hover:text-primary transition-colors">Bid Readiness Scorer</Link></li>
            <li><Link href="/insights" className="hover:text-primary transition-colors">Research &amp; Insights</Link></li>
            <li><Link href="/about" className="hover:text-primary transition-colors">{t.footer.about}</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">{t.footer.contact}</Link></li>
            <li><Link href="/privacy" className="hover:text-primary transition-colors">{t.footer.privacy}</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors">{t.footer.terms}</Link></li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs py-4 border-t" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
        {t.footer.copyright}
      </div>
    </footer>
  );
}