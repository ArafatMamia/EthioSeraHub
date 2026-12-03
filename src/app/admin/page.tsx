"use client";
import { useState, useEffect } from "react";
import { Briefcase, Newspaper, Users, AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";

export default function AdminPage() {
  const [jobsCount, setJobsCount] = useState(0);
  const [articlesCount, setArticlesCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [moderating, setModerating] = useState<string | null>(null);

  const loadPending = () => {
    fetch("/api/admin/pending")
      .then((r) => r.json())
      .then((d) => setPending(d.jobs || []))
      .catch(() => {});
  };

  const moderate = async (id: string, action: "approve" | "reject") => {
    setModerating(id);
    try {
      await fetch("/api/admin/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      loadPending();
      refreshCounts();
    } finally {
      setModerating(null);
    }
  };

  const refreshCounts = () => {
    // server counts via API
    fetch("/api/jobs").then((r) => r.json()).then((d) => setJobsCount((d.jobs || []).length)).catch(() => {});
    fetch("/api/articles").then((r) => r.json()).then((d) => setArticlesCount((d.articles || []).length)).catch(() => {});
  };

  useEffect(() => {
    refreshCounts();
    loadPending();
  }, []);

  const runAgg = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/aggregate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      const data = await res.json();
      setResult(data);
      refreshCounts();
    } catch (e: any) {
      setResult({ error: e?.message || String(e) });
    } finally {
      setRunning(false);
    }
  };

  const stats = [
    { label: "Total jobs (live)", value: jobsCount, icon: Briefcase },
    { label: "Total news articles (live)", value: articlesCount, icon: Newspaper },
    { label: "Job sources", value: 6, icon: Briefcase },
    { label: "News sources", value: 6, icon: Newspaper },
    { label: "Registered users", value: "n/a", icon: Users },
    { label: "Pending submissions", value: "n/a", icon: AlertTriangle },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-2">Admin dashboard</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>Platform overview, content management, and aggregation control.</p>

      <div className="card p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1">
          <h2 className="font-bold text-lg">Aggregation engine</h2>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Pulls from enabled sources (RSS feeds, Telegram channels, manual seed), deduplicates, and removes expired vacancies.
            Configure sources in <code>src/lib/sources.ts</code>. Telegram requires <code>TELEGRAM_BOT_TOKEN</code> env var.
          </p>
          {result && (
            <pre className="mt-2 text-xs p-2 rounded" style={{ background: "var(--bg-elev)" }}>{JSON.stringify(result, null, 2)}</pre>
          )}
        </div>
        <button onClick={runAgg} disabled={running} className="btn-primary inline-flex items-center gap-2">
          <RefreshCw size={16} className={running ? "animate-spin" : ""} /> {running ? "Running..." : "Run aggregation"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon size={20} style={{ color: "var(--primary)" }} />
            <div className="text-2xl font-bold mt-2">{s.value}</div>
            <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <section className="card p-5 mb-6">
        <h2 className="font-bold text-lg mb-3">Pending submissions ({pending.length})</h2>
        {pending.length === 0 && (
          <p className="text-sm" style={{ color: "var(--muted)" }}>No pending submissions.</p>
        )}
        <div className="flex flex-col gap-3">
          {pending.map((j) => (
            <div key={j.id} className="border rounded p-3" style={{ borderColor: "var(--border)" }}>
              <div className="font-semibold">{j.title}</div>
              <div className="text-xs" style={{ color: "var(--muted)" }}>
                {j.organization || "Employer not stated"} · {j.location} · via {j.source}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => moderate(j.id, "approve")}
                  disabled={moderating === j.id}
                  className="btn-primary text-xs px-3 py-1.5"
                >
                  Approve
                </button>
                <button
                  onClick={() => moderate(j.id, "reject")}
                  disabled={moderating === j.id}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-bold text-lg mb-3">Job management</h2>
          <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
            <li>• View collected vacancies</li>
            <li>• Approve / reject vacancies</li>
            <li>• Merge duplicate listings</li>
            <li>• Mark suspicious vacancies</li>
            <li>• Manage job categories</li>
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-bold text-lg mb-3">News management</h2>
          <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
            <li>• Manage publishers and sources</li>
            <li>• Review collected articles</li>
            <li>• Edit summaries and categories</li>
            <li>• Merge duplicate stories</li>
            <li>• Feature important stories</li>
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-bold text-lg mb-3">Source management</h2>
          <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
            <li>• RSS / API / crawler / manual / Telegram</li>
            <li>• Collection frequency</li>
            <li>• Reliability assessment</li>
            <li>• Enable / pause / disable</li>
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-bold text-lg mb-3">User management</h2>
          <ul className="space-y-2 text-sm" style={{ color: "var(--muted)" }}>
            <li>• Roles and permissions</li>
            <li>• Account suspension</li>
            <li>• Report management</li>
            <li>• Notification preferences</li>
          </ul>
        </section>
      </div>
    </div>
  );
}