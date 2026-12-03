import Link from "next/link";
import type { Metadata } from "next";
import { getAllJobs } from "@/lib/store";
import { jobEmployer } from "@/data/jobs";

export const metadata: Metadata = {
  title: "Research & Insights",
  description: "Original, data-backed research on Ethiopian jobs on EthioSeraHub: counts by category, source and origin, salary coverage and submission trends.",
  alternates: { canonical: "/insights" },
};

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const jobs = await getAllJobs();
  const byCategory = new Map<string, number>();
  const bySource = new Map<string, number>();
  let submitted = 0;
  let sourced = 0;
  let withSalary = 0;
  const employers = new Set<string>();
  for (const j of jobs) {
    byCategory.set(j.category, (byCategory.get(j.category) || 0) + 1);
    bySource.set(j.source, (bySource.get(j.source) || 0) + 1);
    if (j.listingOrigin === "submitted" || j.source === "EthioSeraHub Submissions") submitted++;
    else sourced++;
    if (j.salary) withSalary++;
    const e = jobEmployer(j);
    if (e) employers.add(e);
  }
  const topCategories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topSources = [...bySource.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Research & Insights</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        This page is part of EthioSeraHub's original intelligence work: job market statistics computed from the live data behind the platform, alongside career guides and verification policies. The numbers below are calculated from current listings, not estimates or projections.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">What we measure</h2>
      <p className="mb-6" style={{ color: "var(--muted)" }}>
        We count active listings by category, source and origin (directly submitted vs. sourced externally), distinct employers and listings that include salary information. These figures change as listings are added or expire.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="card p-4"><div className="text-2xl font-bold">{jobs.length}</div><div className="text-xs" style={{ color: "var(--muted)" }}>Active listings</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{employers.size}</div><div className="text-xs" style={{ color: "var(--muted)" }}>Distinct employers</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{submitted}</div><div className="text-xs" style={{ color: "var(--muted)" }}>Directly submitted</div></div>
        <div className="card p-4"><div className="text-2xl font-bold">{sourced}</div><div className="text-xs" style={{ color: "var(--muted)" }}>Sourced externally</div></div>
      </div>

      <h2 className="text-xl font-semibold mt-6 mb-2">Listings by category</h2>
      <ul className="space-y-1 mb-6" style={{ color: "var(--muted)" }}>
        {topCategories.map(([name, count]) => (
          <li key={name} className="flex justify-between"><span>{name}</span><span>{count}</span></li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold mt-6 mb-2">Listings by source</h2>
      <ul className="space-y-1 mb-6" style={{ color: "var(--muted)" }}>
        {topSources.map(([name, count]) => (
          <li key={name} className="flex justify-between"><span>{name}</span><span>{count}</span></li>
        ))}
      </ul>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}