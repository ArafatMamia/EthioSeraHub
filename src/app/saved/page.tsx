import { Bookmark, Briefcase, Newspaper } from "lucide-react";
import JobCard from "@/components/JobCard";
import NewsCard from "@/components/NewsCard";
import { getAllJobs, getArticles } from "@/lib/store";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const jobs = await getAllJobs();
  const articles = getArticles();
  const savedJobs = jobs.slice(0, 2);
  const savedNews = articles.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold mb-2">Saved</h1>
      <p className="mb-6" style={{ color: "var(--muted)" }}>Your bookmarked jobs and articles.</p>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><Briefcase size={20} /> Saved jobs</h2>
        {savedJobs.length === 0 ? (
          <div className="card p-6 text-center" style={{ color: "var(--muted)" }}>No saved jobs yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {savedJobs.map((j) => <JobCard key={j.id} job={j} />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><Newspaper size={20} /> Saved articles</h2>
        {savedNews.length === 0 ? (
          <div className="card p-6 text-center" style={{ color: "var(--muted)" }}>No saved articles yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {savedNews.map((a) => <NewsCard key={a.id} article={a} />)}
          </div>
        )}
      </section>
    </div>
  );
}