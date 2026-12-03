import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const articles = (await import("@/lib/store")).getArticles();
  const article = articles.find((a) => a.id === id);
  if (!article) return { title: "Article not found" };
  return {
    title: article.headline,
    description: (article.summary || article.headline).slice(0, 160),
    alternates: { canonical: `/news/${id}` },
  };
}
import { getArticles } from "@/lib/store";
import NewsThumb from "@/components/NewsThumb";
import { Calendar, Globe, ExternalLink, Share2, Bookmark, ImageIcon } from "lucide-react";

export default async function NewsDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const articles = getArticles();
  const article = articles.find((a) => a.id === id);
  if (!article) notFound();

  const related = articles.filter((a) => a.id !== id && a.category === article.category).slice(0, 4);
  const otherPubs = Array.from(new Set(articles.map((a) => a.publisher))).slice(0, 6);

  const initials = (article.publisher || "?").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#151c27]">
      {/* Reading progress bar */}
      <div className="sticky top-20 z-40 w-full bg-[#e2e8f8] h-1">
        <div className="bg-[#ac3400] h-full w-0" id="read-progress" />
      </div>

      {/* Article header */}
      <header className="w-full bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-8">
          <Link href="/news" className="text-sm text-[#ac3400] hover:underline mb-4 inline-block">← Back to news</Link>

          {/* Breadcrumbs + tags */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <nav className="flex items-center gap-2 text-xs text-[#45464c] uppercase tracking-wider">
              <span className="hover:text-[#151c27] cursor-pointer">Intelligence</span>
              <span className="text-[#c6c6cd]">/</span>
              <span className="hover:text-[#151c27] cursor-pointer">Deep Dive</span>
              <span className="text-[#c6c6cd]">/</span>
              <span className="text-[#151c27] font-medium">{article.category}</span>
            </nav>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-[#ffdbd0] text-[#832600] px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ac3400]" />
                {article.category}
              </span>
              <span className="text-[10px] text-[#45464c]">REF: {(article.id || "").slice(0, 12).toUpperCase()}</span>
            </div>
          </div>

          {/* Headline + subtitle */}
          <div className="max-w-4xl mb-6 text-left" dir="ltr">
            <h1 className="text-3xl md:text-5xl font-medium text-[#151c27] leading-[1.12] mb-4" style={{ fontFamily: "Newsreader, serif" }}>
              {article.headline}
            </h1>
                          <p className="text-lg text-[#45464c] leading-relaxed text-left" dir="ltr">
              {(article.summary || "").slice(0, 260)}{(article.summary || "").length > 260 ? "…" : ""}
            </p>
          </div>

          {/* Byline bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 bg-[#f0f3ff] px-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#141b2b] text-white flex items-center justify-center font-bold text-sm">
                {initials}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[#151c27]">{article.publisher}</span>
                  <span className="material-symbols-outlined text-[15px] text-[#ac3400]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                </div>
                <span className="text-xs text-[#45464c]">{article.author || "Editorial Desk"} • {article.language}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#45464c]">
              <span className="inline-flex items-center gap-1"><Calendar size={14} /> {article.published}</span>
              <span className="text-[#c6c6cd]">|</span>
              <span className="inline-flex items-center gap-1"><Globe size={14} /> {article.category}</span>
              <span className="text-[#c6c6cd]">|</span>
              <span className="bg-[#e2e8f8] px-2 py-0.5 text-[#151c27]">VERIFIED SOURCE</span>
            </div>
          </div>

          {/* Hero image */}
          {article.image ? (
            <NewsThumb
              src={article.image}
              alt={article.headline}
              fit="native"
              frameClassName="w-full mb-6 bg-[#f0f3ff]"
            />
          ) : (
            <div className="w-full h-40 flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg, #078930, #fcd116)" }}>
              <ImageIcon size={48} className="text-white opacity-80" />
            </div>
          )}

          {/* Audio player + action toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#151c27] text-white mb-2">
            <div className="flex items-center gap-3 flex-1 min-w-[260px]">
              <button className="w-9 h-9 rounded-full bg-[#ac3400] text-white flex items-center justify-center" type="button">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              </button>
              <div className="flex flex-col flex-1 max-w-md">
                <div className="flex justify-between items-center text-[10px] mb-1 uppercase tracking-wider">
                  <span className="font-semibold">Listen to Briefing</span>
                  <span className="text-[#94a3b8]">00:00 / 02:30</span>
                </div>
                <div className="w-full bg-[#0f172a] h-1">
                  <div className="bg-[#ac3400] h-full w-[12%]" />
                </div>
              </div>
              <span className="hidden lg:inline-block text-[10px] text-[#94a3b8] bg-white/10 px-2 py-0.5">AUDIO SYNTH</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold uppercase tracking-wider transition-colors" type="button">
                <Bookmark size={14} /> Save
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold uppercase tracking-wider transition-colors" type="button">
                <span className="material-symbols-outlined text-[14px]">download</span> PDF
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ac3400] hover:bg-[#fd6b36] text-white text-xs font-semibold uppercase tracking-wider transition-colors" type="button">
                <span className="material-symbols-outlined text-[14px]">format_quote</span> Cite
              </button>
            </div>
          </div>

          {/* Primary action */}
          <div className="flex flex-wrap items-center gap-3">
            <a href={article.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#151c27] hover:bg-[#ac3400] text-white px-4 py-2.5 text-sm font-semibold transition-colors">
              Read original article <ExternalLink size={14} />
            </a>
            <button className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#f0f3ff] hover:bg-[#e2e8f8] text-[#151c27] text-sm font-semibold transition-colors">
              <Share2 size={14} /> Share
            </button>
          </div>
        </div>
      </header>

      {/* Three-column reading layout */}
      <main className="w-full max-w-7xl mx-auto px-4 md:px-10 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left sidebar: TOC + signals + coverage desk */}
          <aside className="lg:col-span-3 space-y-6 order-2 lg:order-1">
            <div className="sticky top-28 space-y-6">
              <div className="bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase tracking-wider font-semibold text-[#151c27]">Table of Contents</span>
                  <span className="text-[10px] text-[#45464c]">3 SECTIONS</span>
                </div>
                <nav className="space-y-1">
                  <a href="#summary" className="block py-1.5 px-2 text-sm text-[#ac3400] bg-[#f0f3ff] font-medium">01. Summary</a>
                  <a href="#details" className="block py-1.5 px-2 text-sm text-[#45464c] hover:text-[#151c27] hover:bg-[#f0f3ff]">02. Details</a>
                  <a href="#related" className="block py-1.5 px-2 text-sm text-[#45464c] hover:text-[#151c27] hover:bg-[#f0f3ff]">03. Related Stories</a>
                </nav>
              </div>

              <div className="bg-[#f0f3ff] p-4 shadow-sm">
                <div className="flex items-center gap-2 text-[#ac3400] mb-2">
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span className="text-xs uppercase tracking-wider font-bold">Key Signals</span>
                </div>
                <h4 className="text-lg font-bold text-[#151c27] mb-3" style={{ fontFamily: "Newsreader, serif" }}>At a Glance</h4>
                <ul className="space-y-2 text-sm text-[#45464c]">
                  <li className="flex items-start gap-2"><span className="text-[#ac3400] font-bold">•</span><span><strong>Publisher:</strong> {article.publisher}</span></li>
                  <li className="flex items-start gap-2"><span className="text-[#ac3400] font-bold">•</span><span><strong>Category:</strong> {article.category}</span></li>
                  <li className="flex items-start gap-2"><span className="text-[#ac3400] font-bold">•</span><span><strong>Language:</strong> {article.language}</span></li>
                  <li className="flex items-start gap-2"><span className="text-[#ac3400] font-bold">•</span><span><strong>Published:</strong> {article.published}</span></li>
                </ul>
              </div>

              <div className="bg-white p-4 shadow-sm">
                <span className="text-xs uppercase tracking-wider text-[#45464c] block mb-2">Coverage Desk</span>
                <p className="text-sm font-medium text-[#151c27]">EthioSeraHub News Aggregation</p>
                <p className="text-xs text-[#45464c] mt-2">Source: {article.publisher}</p>
                <div className="mt-3 pt-2 text-[#45464c] text-[10px]">
                  <span>Next update: Live feed</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Center: article body */}
          <article className="lg:col-span-6 bg-white p-6 md:p-8 shadow-sm order-1 lg:order-2">
            <section id="summary" className="mb-8">
              <span className="text-xs uppercase tracking-wider text-[#ac3400] font-semibold block mb-2">Section 01 // Summary</span>
              <h2 className="text-2xl font-medium text-[#151c27] mb-4" style={{ fontFamily: "Newsreader, serif" }}>Story Summary</h2>
              {/* Drop cap */}
              <p className="text-base text-[#151c27] leading-relaxed mb-4 text-left" dir="ltr">
                <span className="float-left text-[#151c27] text-6xl leading-[0.8] pr-3 pt-1 font-bold" style={{ fontFamily: "Newsreader, serif" }}>
                  {(article.headline || "?").charAt(0)}
                </span>
                {article.summary}
              </p>
              <p className="text-sm text-[#45464c] leading-relaxed">
                EthioSeraHub displays headlines, short summaries, and links to original articles. Full content belongs to the original publisher. Click &quot;Read original article&quot; to view the complete story on the publisher&apos;s site.
              </p>
              {/* Pull quote */}
              <div className="my-6 p-6 bg-[#f0f3ff]">
                <div className="flex items-start gap-2">
                  <span className="text-5xl text-[#ac3400] leading-none" style={{ fontFamily: "Newsreader, serif" }}>&ldquo;</span>
                  <div>
                    <blockquote className="text-lg text-[#151c27] italic leading-snug mb-2" style={{ fontFamily: "Newsreader, serif" }}>
                      {article.headline}
                    </blockquote>
                    <cite className="block text-[10px] text-[#45464c] uppercase tracking-wider font-semibold not-italic">
                      — {article.publisher}
                    </cite>
                  </div>
                </div>
              </div>
            </section>

            <section id="details" className="mb-8">
              <span className="text-xs uppercase tracking-wider text-[#ac3400] font-semibold block mb-2">Section 02 // Details</span>
              <h2 className="text-2xl font-medium text-[#151c27] mb-4" style={{ fontFamily: "Newsreader, serif" }}>Source &amp; Metadata</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-[#f0f3ff] p-3">
                  <span className="text-[10px] uppercase text-[#45464c] block">Publisher</span>
                  <span className="text-sm font-bold text-[#151c27]">{article.publisher}</span>
                </div>
                <div className="bg-[#f0f3ff] p-3">
                  <span className="text-[10px] uppercase text-[#45464c] block">Category</span>
                  <span className="text-sm font-bold text-[#151c27]">{article.category}</span>
                </div>
                <div className="bg-[#f0f3ff] p-3">
                  <span className="text-[10px] uppercase text-[#45464c] block">Language</span>
                  <span className="text-sm font-bold text-[#151c27]">{article.language}</span>
                </div>
                <div className="bg-[#f0f3ff] p-3">
                  <span className="text-[10px] uppercase text-[#45464c] block">Published</span>
                  <span className="text-sm font-bold text-[#151c27]">{article.published}</span>
                </div>
              </div>
            </section>

            {related.length > 0 && (
              <section id="related" className="mb-8">
                <span className="text-xs uppercase tracking-wider text-[#ac3400] font-semibold block mb-2">Section 03 // Related</span>
                <h2 className="text-2xl font-medium text-[#151c27] mb-4" style={{ fontFamily: "Newsreader, serif" }}>Related Stories</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {related.map((a) => (
                    <Link key={a.id} href={`/news/${a.id}`} className="block bg-[#f0f3ff] p-3 hover:bg-[#e2e8f8] transition-colors">
                      {a.image && (
                        <NewsThumb
                          src={a.image}
                          alt={a.headline}
                          fit="thumb"
                          className="mb-2"
                          frameClassName="mb-2 bg-white"
                        />
                      )}
                      <h3 className="font-semibold text-sm text-[#151c27] line-clamp-2">{a.headline}</h3>
                      <p className="text-xs text-[#45464c] mt-1">{a.publisher} • {a.published}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Right sidebar */}
          <aside className="lg:col-span-3 space-y-6 order-3">
            {/* Featured role card */}
            <div className="bg-[#151c27] text-white p-4 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-widest text-[#ac3400] font-bold">Featured Role</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#94a3b8] bg-white/10 px-1.5 py-0.5">PRIORITY 1</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "Newsreader, serif" }}>Senior Distributed Training Engineer</h3>
              <p className="text-xs text-[#94a3b8] mb-3">Together AI • Cluster Ops</p>
              <div className="bg-[#0f172a] p-3 mb-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-[#94a3b8]">BASE SALARY</span>
                  <span className="text-white font-bold">$260k – $340k</span>
                </div>
                <div className="flex justify-between items-center text-[10px] mt-1">
                  <span className="text-[#94a3b8]">EQUITY GRANT</span>
                  <span className="text-[#ac3400] font-bold">0.10% – 0.18%</span>
                </div>
              </div>
              <a href="/jobs" className="w-full block text-center bg-[#ac3400] hover:bg-[#fd6b36] text-white text-sm font-medium py-2 transition-colors">
                View Open Roles
              </a>
            </div>

            {/* Covered entities */}
            <div className="bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#151c27]">Covered Entities</span>
                <span className="text-[10px] text-[#ac3400] font-medium">{otherPubs.length} SOURCES</span>
              </div>
              <div className="space-y-2">
                {otherPubs.map((p) => (
                  <div key={p} className="p-2 bg-[#f0f3ff] hover:bg-[#e2e8f8] transition-colors">
                    <h4 className="text-sm font-bold text-[#151c27]">{p}</h4>
                    <span className="text-[10px] text-[#45464c]">Verified publisher</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Related dossiers */}
            <div className="bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#151c27]">Related Dossiers</span>
                <span className="text-[10px] text-[#45464c]">RECENT</span>
              </div>
              <div className="space-y-3">
                {related.slice(0, 2).map((a) => (
                  <Link key={a.id} href={`/news/${a.id}`} className="block group">
                    <span className="text-[10px] text-[#ac3400] uppercase font-semibold">{a.category} • {a.published}</span>
                    <h5 className="text-sm font-bold text-[#151c27] group-hover:text-[#ac3400] transition-colors mt-0.5 line-clamp-2" style={{ fontFamily: "Newsreader, serif" }}>
                      {a.headline}
                    </h5>
                    <p className="text-xs text-[#45464c] line-clamp-2 mt-1">{a.summary}</p>
                  </Link>
                ))}
                {related.length === 0 && (
                  <p className="text-xs text-[#45464c]">No related stories.</p>
                )}
              </div>
            </div>

            {/* Discussion teaser */}
            <div className="bg-[#f0f3ff] p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-[18px] text-[#151c27]">forum</span>
                <span className="text-xs uppercase tracking-wider font-semibold text-[#151c27]">Terminal Desk Chat</span>
                <span className="text-[10px] bg-[#ffdbd0] text-[#832600] px-1.5 py-0.5">LIVE</span>
              </div>
              <p className="text-xs text-[#45464c] mb-3">Join readers discussing this story.</p>
              <input type="text" placeholder="Add commentary (Verified only)..." className="w-full bg-white text-[#151c27] placeholder:text-[#45464c] px-3 py-2 text-sm focus:outline-none" />
            </div>
          </aside>
        </div>
      </main>

    </div>
  );
}