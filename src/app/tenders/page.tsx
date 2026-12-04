import Link from "next/link";
import { getAllTenders } from "@/lib/tender-store";
import { TENDER_CATEGORIES, TENDER_SECTORS, TENDER_REGIONS } from "@/data/tenders";
import type { Tender } from "@/data/tenders";
import Countdown from "@/components/Countdown";
import { countdownLabel } from "@/data/tenders";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tenders, Grants & Bids in Ethiopia",
  description:
    "Aggregated NGO, UN, World Bank and government tenders, startup grants, diaspora investment incentives and bids in Ethiopia, with deadlines and eligibility.",
  alternates: { canonical: "/tenders" },
};

type SearchParams = {
  q?: string;
  category?: string;
  sector?: string;
  region?: string;
  source?: string;
};

function tally(values: (string | undefined)[]) {
  const counts = new Map<string, number>();
  for (const raw of values) {
    const value = (raw || "").trim();
    if (!value) continue;
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({ value, count }));
}

export default async function TendersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const all = await getAllTenders();
  const q = (sp?.q || "").trim().slice(0, 120);
  const category = (sp?.category || "").trim();
  const sector = (sp?.sector || "").trim();
  const region = (sp?.region || "").trim();
  const source = (sp?.source || "").trim();

  const needle = q.toLowerCase();
  const filtered = all.filter((t) => {
    if (needle) {
      const hay = `${t.title} ${t.issuer} ${t.description || ""} ${t.sector} ${t.region}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (category && category !== "all" && t.category !== category) return false;
    if (sector && sector !== "all" && t.sector !== sector) return false;
    if (region && region !== "all" && t.region !== region) return false;
    if (source && source !== "all" && t.source !== source) return false;
    return true;
  });

  const sources = tally(all.map((t) => t.source));
  const sectors = tally(all.map((t) => t.sector));
  const categories = tally(all.map((t) => t.category));

  const href = (next: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const base = { q, category, sector, region, source, ...next };
    for (const [k, v] of Object.entries(base)) {
      if (!v || v === "all") continue;
      params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/tenders?${qs}` : "/tenders";
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        <div className="max-w-[1440px] mx-auto px-margin py-space-lg w-full flex flex-col gap-space-lg">
          <section className="flex flex-col gap-space-sm pt-space-xs">
            <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs font-label-sm text-label-sm text-on-surface-variant">
              <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">home</span>
                <span>Home</span>
              </Link>
              <span className="text-outline-variant">/</span>
              <span className="text-primary font-semibold">Tenders &amp; Bids</span>
            </nav>
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md pb-space-xs">
              <div className="flex flex-col gap-1 max-w-3xl">
                <div className="flex items-center gap-space-sm flex-wrap">
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">
                    Tenders, Grants &amp; Bids in Ethiopia
                  </h1>
                  <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm px-2.5 py-0.5 rounded-full shadow-sm font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                    Live {filtered.length} {q || category || sector || region || source ? "Matching" : "Active"}
                  </span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Aggregated from QELAL's Ethiopian tender feed (government, NGO and institutional buyers) plus curated grants and incentives — with deadlines, eligibility and source links. Every listing links to its original notice; verify before you bid.
                </p>
              </div>
              <div className="flex items-center gap-space-sm flex-wrap self-start xl:self-end">
                <Link
                  href="/bid-scorer"
                  className="inline-flex items-center gap-space-xs bg-primary text-on-primary hover:bg-primary-container px-space-md py-2 rounded-xl font-label-md text-label-md font-semibold transition-all shadow-sm active:scale-98"
                >
                  <span className="material-symbols-outlined text-[18px]">fact_check</span>
                  <span>Bid Readiness Scorer</span>
                </Link>
                <Link
                  href="/alerts"
                  className="inline-flex items-center gap-space-xs bg-surface-container-lowest text-on-surface hover:bg-surface-container-low px-space-md py-2 rounded-xl font-label-md text-label-md font-semibold transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">add_alert</span>
                  <span>Deadline Alerts</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Filters */}
          <section className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <form className="grid grid-cols-1 md:grid-cols-5 gap-space-sm" action="/tenders" method="get">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search tenders, issuers, sectors…"
                className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none"
              />
              <select name="category" defaultValue={category} className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none">
                <option value="">All categories</option>
                {TENDER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select name="sector" defaultValue={sector} className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none">
                <option value="">All sectors</option>
                {TENDER_SECTORS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select name="region" defaultValue={region} className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none">
                <option value="">All regions</option>
                {TENDER_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button type="submit" className="bg-primary text-on-primary px-space-md py-2 rounded-xl font-label-md text-label-md font-semibold">
                Filter
              </button>
            </form>
            {sources.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-[11px] text-outline">Sources:</span>
                {sources.map((s) => (
                  <Link
                    key={s.value}
                    href={href({ source: source === s.value ? "" : s.value })}
                    className={`text-[11px] px-2 py-0.5 rounded-full ${source === s.value ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"}`}
                  >
                    {s.value} ({s.count})
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* List */}
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-md">
            {filtered.length === 0 && (
              <div className="col-span-full bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm text-center text-on-surface-variant">
                No tenders match your filters yet.
              </div>
            )}
            {filtered.map((t) => (
              <article key={t.id} className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary-fixed px-2 py-0.5 rounded-full">
                    {t.category}
                  </span>
                  {t.verified && (
                    <span className="text-[10px] text-on-primary-fixed-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">verified</span> Verified
                    </span>
                  )}
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold leading-snug">{t.title}</h3>
                <p className="text-[12px] text-on-surface-variant">{t.issuer}</p>
                <p className="text-body-sm text-on-surface-variant line-clamp-3">{t.description}</p>
                <div className="flex flex-wrap gap-2 text-[11px] text-outline">
                  <span className="bg-surface-container-low px-2 py-0.5 rounded">{t.sector}</span>
                  <span className="bg-surface-container-low px-2 py-0.5 rounded">{t.region}</span>
                  {t.budget && <span className="bg-surface-container-low px-2 py-0.5 rounded">{t.budget}</span>}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-outline">Deadline</span>
                    <span className="font-label-md text-label-md text-tertiary font-bold">
                      <Countdown deadline={t.deadline} initial={countdownLabel(t.deadline)} />
                    </span>
                    <span className="text-[10px] text-outline">{new Date(t.deadline).toLocaleDateString()}</span>
                  </div>
                  <a
                    href={t.applicationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-primary text-on-primary px-3 py-1.5 rounded-lg text-[12px] font-semibold"
                  >
                    View &amp; Apply <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
              </article>
            ))}
          </section>

        </div>
      </main>
    </div>
  );
}
