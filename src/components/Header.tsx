"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Newspaper, Bookmark, Search, Menu, X } from "lucide-react";
import { useState } from "react";
import PostJobModal from "./PostJobModal";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { useI18n } from "./LanguageProvider";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const { t } = useI18n();

  const nav: { href: string; label: string }[] = [
    { href: "/", label: t.nav.home },
    { href: "/jobs", label: t.nav.jobs },
    { href: "/tenders", label: "Tenders & Bids" },
    { href: "/services", label: "Services" },
    { href: "/news", label: t.nav.news },
    { href: "/tools", label: "Free Tools" },
    { href: "/sources", label: t.nav.sources },
    { href: "/alerts", label: t.nav.alerts },
    { href: "/saved", label: t.nav.saved },
  ];
  return (
    <header className="sticky top-0 z-40 border-b" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--primary)", color: "#fff" }}>EH</span>
            <span className="hidden sm:inline">EthioSeraHub</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-1">
            {nav.map((n) => {
              const active = pathname === n.href;
              const style = {
                color: active ? "var(--primary)" : "var(--fg)",
                background: active ? "var(--primary-soft)" : "transparent",
              };
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={style}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPostOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
              style={{ background: "var(--primary)", color: "#fff" }}
            >
              <span className="material-symbols-outlined text-[18px]">post_add</span>
              <span>{t.nav.postJob}</span>
            </button>
            <ThemeToggle />
            <LanguageSwitcher />
            <Link href="/search" className="p-2 rounded-lg hover:opacity-80" aria-label="Search">
              <Search size={20} />
            </Link>
            <button className="lg:hidden p-2 rounded-lg" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden pb-3 flex flex-col gap-1">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium">
                {n.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => { setOpen(false); setPostOpen(true); }}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold"
              style={{ background: "var(--primary)", color: "#fff" }}
            >
              <span className="material-symbols-outlined text-[18px]">post_add</span>
              <span>{t.nav.postJob}</span>
            </button>
          </div>
        )}
      </div>
      <PostJobModal open={postOpen} onClose={() => setPostOpen(false)} />
    </header>
  );
}
