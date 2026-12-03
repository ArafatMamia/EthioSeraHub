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

  const nav: { href: string; label: string; modal?: boolean }[] = [
    { href: "/", label: t.nav.home },
    { href: "/jobs", label: t.nav.jobs },
    { href: "/submit", label: t.nav.postJob, modal: true },
    { href: "/news", label: t.nav.news },
    { href: "/sources", label: t.nav.sources },
    { href: "/tools", label: "Free Tools" },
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
          <nav className="hidden md:flex items-center gap-1">
            {nav.map((n) => {
              const active = pathname === n.href;
              const style = {
                color: active ? "var(--primary)" : "var(--fg)",
                background: active ? "var(--primary-soft)" : "transparent",
              };
              if (n.modal) {
                return (
                  <button
                    key={n.href}
                    type="button"
                    onClick={() => setPostOpen(true)}
                    className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={style}
                  >
                    {n.label}
                  </button>
                );
              }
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
            <ThemeToggle />
            <LanguageSwitcher />
            <Link href="/search" className="p-2 rounded-lg hover:opacity-80" aria-label="Search">
              <Search size={20} />
            </Link>
            <button className="md:hidden p-2 rounded-lg" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden pb-3 flex flex-col gap-1">
            {nav.map((n) =>
              n.modal ? (
                <button
                  key={n.href}
                  type="button"
                  onClick={() => { setOpen(false); setPostOpen(true); }}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-left"
                >
                  {n.label}
                </button>
              ) : (
                <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium">
                  {n.label}
                </Link>
              )
            )}
          </div>
        )}
      </div>
      <PostJobModal open={postOpen} onClose={() => setPostOpen(false)} />
    </header>
  );
}
