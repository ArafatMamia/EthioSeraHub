"use client";
import { useState, useMemo, useEffect } from "react";
import JobCard from "@/components/JobCard";
import NewsCard from "@/components/NewsCard";
import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import { Search, Loader2 } from "lucide-react";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    fetch("/api/jobs").then((r) => r.json()).then((d) => setJobs(d.jobs || [])).catch(() => {});
    fetch("/api/articles").then((r) => r.json()).then((d) => setArticles(d.articles || [])).catch(() => {});
  }, []);

  const jobResults = useMemo(() => {
    if (!q) return [];
    return jobs.filter((j) => `${j.title} ${j.organization} ${j.category} ${(j.skills || []).join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  }, [q, jobs]);

  const newsResults = useMemo(() => {
    if (!q) return [];
    return articles.filter((a) => `${a.headline} ${a.summary} ${a.publisher} ${a.category}`.toLowerCase().includes(q.toLowerCase()));
  }, [q, articles]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-6">Search</h1>
      <div className="flex items-center gap-2 rounded-xl px-4 py-3 border mb-6" style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}>
        <Search size={20} style={{ color: "var(--muted)" }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, news, organizations..." className="flex-1 bg-transparent outline-none text-lg" autoFocus />
      </div>

      {!q && <p style={{ color: "var(--muted)" }}>Type to search across jobs and news.</p>}

      {q && (
        <>
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">Jobs ({jobResults.length})</h2>
            {jobResults.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>No jobs found.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {jobResults.map((j) => <JobCard key={j.id} job={j} />)}
              </div>
            )}
          </section>
          <section>
            <h2 className="text-xl font-bold mb-3">News ({newsResults.length})</h2>
            {newsResults.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>No news found.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {newsResults.map((a) => <NewsCard key={a.id} article={a} />)}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}