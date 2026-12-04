"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Answers = {
  registered: boolean;
  sectorMatch: boolean;
  experience: number;
  financialCapacity: boolean;
  hasBidSecurity: boolean;
  hasTechnicalProposal: boolean;
  hasFinancialProposal: boolean;
  deadlineDays: number;
  diaspora: boolean;
  isoCertified: boolean;
};

const DEFAULTS: Answers = {
  registered: true,
  sectorMatch: true,
  experience: 3,
  financialCapacity: true,
  hasBidSecurity: false,
  hasTechnicalProposal: false,
  hasFinancialProposal: false,
  deadlineDays: 14,
  diaspora: false,
  isoCertified: false,
};

export default function BidScorerPage() {
  const [a, setA] = useState<Answers>(DEFAULTS);

  const result = useMemo(() => {
    let score = 0;
    const max = 100;
    const checks: { label: string; ok: boolean; weight: number }[] = [];

    const add = (label: string, ok: boolean, weight: number) => {
      checks.push({ label, ok, weight });
      if (ok) score += weight;
    };

    add("Legally registered entity", a.registered, 15);
    add("Sector matches tender scope", a.sectorMatch, 15);
    add("Adequate prior experience (≥3 yrs)", a.experience >= 3, 15);
    add("Financial capacity confirmed", a.financialCapacity, 10);
    add("Bid security available", a.hasBidSecurity, 10);
    add("Technical proposal drafted", a.hasTechnicalProposal, 15);
    add("Financial proposal drafted", a.hasFinancialProposal, 10);
    add("ISO / quality certification", a.isoCertified, 5);
    add("Diaspora investor eligibility", a.diaspora, 5);

    // Deadline urgency penalty
    let urgency = "Comfortable";
    if (a.deadlineDays <= 3) { urgency = "Critical — submit immediately"; score = Math.max(0, score - 10); }
    else if (a.deadlineDays <= 7) { urgency = "Tight — prioritize"; }
    else if (a.deadlineDays <= 14) { urgency = "Moderate"; }

    const readiness = score >= 75 ? "Ready to bid" : score >= 50 ? "Needs preparation" : "Not eligible yet";
    const color = score >= 75 ? "text-primary" : score >= 50 ? "text-secondary" : "text-tertiary";

    return { score, max, checks, urgency, readiness, color };
  }, [a]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => ({ ...prev, [k]: v }));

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
              <Link href="/tenders" className="hover:text-primary transition-colors">Tenders &amp; Bids</Link>
              <span className="text-outline-variant">/</span>
              <span className="text-primary font-semibold">Bid Readiness Scorer</span>
            </nav>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">
              Bid Eligibility &amp; Proposal Readiness Scorer
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-3xl">
              A decision-support tool: estimate your eligibility and proposal readiness before investing time in a bid. Scores are indicative only — final eligibility is determined by the issuing organization.
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            {/* Form */}
            <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-md">
              <h2 className="font-headline-sm text-headline-sm font-bold">Your profile</h2>

              <Toggle label="Legally registered entity" value={a.registered} onChange={(v) => set("registered", v)} />
              <Toggle label="Sector matches the tender scope" value={a.sectorMatch} onChange={(v) => set("sectorMatch", v)} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold">Years of relevant experience</label>
                <input type="number" min={0} max={40} value={a.experience} onChange={(e) => set("experience", Number(e.target.value) || 0)} className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none w-32" />
              </div>
              <Toggle label="Financial capacity confirmed" value={a.financialCapacity} onChange={(v) => set("financialCapacity", v)} />
              <Toggle label="Bid security available" value={a.hasBidSecurity} onChange={(v) => set("hasBidSecurity", v)} />
              <Toggle label="Technical proposal drafted" value={a.hasTechnicalProposal} onChange={(v) => set("hasTechnicalProposal", v)} />
              <Toggle label="Financial proposal drafted" value={a.hasFinancialProposal} onChange={(v) => set("hasFinancialProposal", v)} />
              <Toggle label="ISO / quality certification held" value={a.isoCertified} onChange={(v) => set("isoCertified", v)} />
              <Toggle label="Diaspora investor eligibility" value={a.diaspora} onChange={(v) => set("diaspora", v)} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-semibold">Days until deadline</label>
                <input type="number" min={0} max={365} value={a.deadlineDays} onChange={(e) => set("deadlineDays", Number(e.target.value) || 0)} className="bg-surface-container-low px-space-md py-2 rounded-xl font-body-sm text-body-sm outline-none w-32" />
              </div>
            </div>

            {/* Result */}
            <div className="lg:col-span-5 flex flex-col gap-space-md">
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-md">
                <h2 className="font-headline-sm text-headline-sm font-bold">Result</h2>
                <div className="flex items-end gap-2">
                  <span className={`text-5xl font-extrabold ${result.color}`}>{result.score}</span>
                  <span className="text-outline text-sm mb-2">/ {result.max}</span>
                </div>
                <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${result.score}%` }} />
                </div>
                <div className={`font-label-md text-label-md font-bold ${result.color}`}>{result.readiness}</div>
                <div className="text-[12px] text-on-surface-variant">
                  Deadline urgency: <span className="font-semibold">{result.urgency}</span>
                </div>
                <ul className="flex flex-col gap-1 pt-2 border-t border-outline-variant">
                  {result.checks.map((c) => (
                    <li key={c.label} className="flex items-center justify-between text-[12px]">
                      <span className={c.ok ? "text-on-surface" : "text-outline"}>{c.label}</span>
                      <span className={c.ok ? "text-primary font-bold" : "text-tertiary font-bold"}>{c.ok ? "✓" : "✗"}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-outline italic">
                  Decision support only. Always verify eligibility against the official tender document. No guaranteed outcomes.
                </p>
              </div>
              <Link href="/tenders" className="inline-flex items-center gap-1 text-primary font-semibold text-sm">
                <span className="material-symbols-outlined text-[16px]">arrow_back</span> Back to tenders
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between p-2 rounded hover:bg-surface-container-low cursor-pointer transition-colors">
      <span className="text-sm text-on-surface">{label}</span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-primary" />
    </label>
  );
}
