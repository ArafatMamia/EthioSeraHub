import Link from "next/link";
import NewsThumb from "@/components/NewsThumb";
import { getArticles } from "@/lib/store";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(value?: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const PAGE_SIZE = 24;

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const allArticles = getArticles();
  const totalPages = Math.max(1, Math.ceil(allArticles.length / PAGE_SIZE));
  const requested = parseInt(sp?.page || "1", 10);
  const page = Math.min(totalPages, Math.max(1, isNaN(requested) ? 1 : requested));
  const featured = page === 1 ? allArticles[0] : undefined;
  const stream = page === 1
    ? allArticles.slice(1, 1 + PAGE_SIZE)
    : allArticles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        {/* Macro Economic Ticker Strip */}
        <section className="w-full bg-surface-container-high py-2.5 overflow-x-auto shadow-sm">
          <div className="max-w-[1440px] mx-auto px-margin flex items-center justify-between gap-space-lg text-nowrap min-w-[1020px]">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-2 h-2 rounded-full bg-secondary-container animate-pulse" />
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-bold">Market Wire / የገበያ መረጃ</span>
            </div>
            <div className="flex items-center gap-space-lg font-body-sm text-body-sm">
              <div className="flex items-center gap-2 bg-surface-container-lowest px-space-sm py-1 rounded-lg shadow-sm">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">NBE Indicative USD:</span>
                <span className="font-label-md text-label-md font-bold text-primary">122.45 / 124.90</span>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-lowest px-space-sm py-1 rounded-lg shadow-sm">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">CBE Selling:</span>
                <span className="font-label-md text-label-md font-bold text-on-surface">125.10 ETB</span>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-lowest px-space-sm py-1 rounded-lg shadow-sm">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">ECX Sidama G1:</span>
                <span className="font-label-md text-label-md font-semibold text-on-surface">4,820 ETB/Frasula</span>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-lowest px-space-sm py-1 rounded-lg shadow-sm">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">Urban Inflation:</span>
                <span className="font-label-md text-label-md font-bold text-secondary">17.4%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-Header & Hero Controls */}
        <section className="w-full bg-surface-container-lowest py-space-xl shadow-sm">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-sm">
              <nav className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                <span className="text-primary font-semibold">National &amp; Economic Dispatch</span>
              </nav>
              <div className="flex items-center gap-2 bg-surface-container-low px-space-sm py-1 rounded-full">
                <span className="h-2 w-2 rounded-full bg-primary-container animate-pulse" />
                <span className="font-label-sm text-label-sm text-on-surface-variant">Ingesting from <strong>{allArticles.length} Verified Dispatches</strong></span>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg mb-space-lg">
              <div className="max-w-4xl">
                <div className="inline-flex items-center gap-1.5 bg-primary-container/10 text-primary-container px-2.5 py-1 rounded-full font-label-sm text-label-sm mb-2">
                  <span className="material-symbols-outlined text-[15px]">verified</span>
                  Official Civic Intelligence Feed
                </div>
                <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight mb-2">Ethiopian National &amp; Economic Intelligence Wire</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed">
                  High-velocity, multi-source civic reporting synchronized from {allArticles.length}+ verified dispatches across Ethiopian institutions, ministries, and trusted newsrooms.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm flex-shrink-0">
                <Link href="/alerts" className="flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary px-space-md py-2.5 rounded-lg font-label-md text-label-md transition-all shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">mark_email_read</span>
                  <span>Subscribe to Daily Digest</span>
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button className="bg-primary-container text-on-primary px-3.5 py-1.5 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 shadow-sm flex-shrink-0">
                <span>All News</span>
                <span className="bg-surface-container-lowest/20 text-on-primary px-1.5 py-0.2 rounded-full text-[10px]">{allArticles.length}</span>
              </button>
              {["Macroeconomy & NBE FX", "Banking & Fintech", "Infrastructure & Energy", "Telecom & Tech", "Agriculture & Commodities"].map((c) => (
                <button key={c} className="bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface px-3.5 py-1.5 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-colors flex-shrink-0">
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main Content Layout */}
        <main className="w-full py-space-xl">
          <div className="max-w-[1440px] mx-auto px-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              {/* Main Newsfeed Column */}
              <div className="lg:col-span-8 flex flex-col gap-space-lg">
                {/* Featured Lead Story */}
                {featured && (
                  <article className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md">
                      <div className="flex items-center gap-2">
                        <span className="bg-secondary-fixed text-on-secondary-fixed px-2.5 py-1 rounded font-label-sm text-label-sm font-semibold uppercase tracking-wider">{featured.category}</span>
                        <span className="text-on-surface-variant font-calendar-dual text-calendar-dual">{featured.publisher}</span>
                      </div>
                      <div className="flex items-center bg-surface-container-low px-2.5 py-1 rounded-lg font-calendar-dual text-calendar-dual shadow-sm">
                        <span className="text-on-surface-variant">{formatDate(featured.published)}</span>
                      </div>
                    </div>
                    <Link href={`/news/${featured.id}`}>
                      <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight mb-space-sm hover:text-primary transition-colors cursor-pointer line-clamp-3 text-left" dir="ltr">{featured.headline}</h2>
                    </Link>
                    {featured.image && (
                      <NewsThumb
                        src={featured.image}
                        alt={featured.headline}
                        fit="native"
                        frameClassName="w-full rounded-lg mb-space-md shadow-sm"
                      />
                    )}
                    {featured.summary && (
                      <p className="font-body-md text-body-md text-on-surface-variant mb-space-md leading-relaxed line-clamp-4 text-left" dir="ltr">{featured.summary}</p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-sm">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="bg-surface-container text-on-surface-variant font-label-sm text-label-sm px-2.5 py-1 rounded-full">{featured.language}</span>
                      </div>
                      <Link href={`/news/${featured.id}`} className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface px-space-sm py-1.5 rounded-lg font-label-sm text-label-sm transition-colors">
                        Read Full Story <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </Link>
                    </div>
                  </article>
                )}

                {/* Secondary Stream */}
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[22px]">feed</span>
                      Live Intelligence Stream
                    </h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Sorted by freshness</span>
                  </div>
                  {stream.map((a) => (
                    <article key={a.id} className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-row items-start gap-space-md">
                      {a.image && (
                        <div className="shrink-0 w-28 sm:w-32 self-start">
                          <NewsThumb
                            src={a.image}
                            alt={a.headline}
                            fit="thumb"
                            className="max-h-40"
                          />
                        </div>
                      )}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 font-calendar-dual text-calendar-dual text-on-surface-variant">
                              <span className="font-semibold text-primary">{a.publisher}</span>
                              <span>•</span>
                              <span>{formatDate(a.published)}</span>
                            </div>
                          </div>
                          <Link href={`/news/${a.id}`}>
                            <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold mb-1 hover:text-primary cursor-pointer line-clamp-2 text-left" dir="ltr">{a.headline}</h4>
                          </Link>
                          {a.summary && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 text-left" dir="ltr">{a.summary}</p>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2">
                            <span className="bg-surface-container-low text-on-surface-variant font-label-sm text-[11px] px-2 py-0.5 rounded">{a.language}</span>
                          </div>
                          <Link href={`/news/${a.id}`} className="font-label-sm text-label-sm text-primary font-semibold flex items-center hover:underline">
                            Read Report <span className="material-symbols-outlined text-[14px] ml-0.5">arrow_forward</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-space-sm">
                  <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary-container text-[18px] animate-spin">sync</span>
                    <span>Showing {stream.length} of {allArticles.length} verified dispatches (page {page} of {totalPages})</span>
                  </div>
                  <nav className="flex items-center gap-1" aria-label="Pagination">
                    {page > 1 && (
                      <Link href={`/news?page=${page - 1}`} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Prev</Link>
                    )}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                      .map((p, idx, arr) => (
                        <span key={p} className="flex items-center gap-1">
                          {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-outline">…</span>}
                          <Link
                            href={`/news?page=${p}`}
                            className={`px-3 py-1.5 rounded-lg font-label-sm transition-colors ${p === page ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface hover:bg-surface-container"}`}
                          >
                            {p}
                          </Link>
                        </span>
                      ))}
                    {page < totalPages && (
                      <Link href={`/news?page=${page + 1}`} className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-sm hover:bg-surface-container transition-colors">Next</Link>
                    )}
                  </nav>
                </div>
              </div>

              {/* Right Sidebar */}
              <aside className="lg:col-span-4 flex flex-col gap-space-lg">
                {/* Ingest Status */}
                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                  <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">sensors</span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Live Ingest Status</h3>
                    </div>
                    <span className="bg-surface-container-low text-primary-container font-label-sm text-[10px] px-2 py-0.5 rounded-full font-bold">99.8% Uptime</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Automated crawler polling verified Ethiopian Telegram channels and press feeds.</p>
                  <div className="space-y-space-sm mb-space-md">
                    {["@TikvahEthiopia", "@EnaNews", "@ShegerPress", "@AddisStandard"].map((c) => (
                      <div key={c} className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                            <span className="material-symbols-outlined text-[16px]">send</span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="font-label-md text-label-md text-on-surface truncate font-semibold">{c}</span>
                              <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                            </div>
                            <span className="font-calendar-dual text-calendar-dual text-on-surface-variant">Live sync</span>
                          </div>
                        </div>
                        <span className="h-2.5 w-2.5 rounded-full bg-primary-container" title="Operational" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audio Briefing */}
                <div className="bg-gradient-to-br from-primary-container to-primary text-on-primary rounded-xl p-space-md shadow-md relative overflow-hidden">
                  <div className="flex items-center justify-between mb-space-sm relative z-10">
                    <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded font-label-sm text-[10px] font-bold uppercase tracking-wider">Morning Audio Wire</span>
                    <span className="font-calendar-dual text-calendar-dual opacity-80">Daily Brief</span>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm font-bold text-on-primary mb-1 relative z-10">Morning Ethiopia Business Brief</h4>
                  <p className="font-body-sm text-body-sm opacity-90 mb-space-md relative z-10">Curated summary of NBE FX directive, commercial bank rates, and fuel logistics.</p>
                  <div className="flex items-center justify-between relative z-10">
                    <button className="flex items-center gap-2 bg-surface-container-lowest text-primary px-space-md py-2 rounded-lg font-label-md text-label-md font-bold hover:bg-surface-container-low transition-colors shadow-sm">
                      <span className="material-symbols-outlined text-[20px] text-primary-container">play_arrow</span>
                      <span>Play Now</span>
                    </button>
                    <a href="https://hulum-everthing.netlify.app/tools/text-to-speech" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-on-primary/90 hover:text-on-primary font-label-sm text-label-sm font-semibold underline-offset-2 hover:underline">
                      <span className="material-symbols-outlined text-[16px]">record_voice_over</span>
                      <span>Text to Speech</span>
                    </a>
                  </div>
                </div>

                {/* Trending Keywords */}
                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                  <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-[20px]">local_fire_department</span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Trending in Ethiopian News</h3>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {["#NBEForexDirectives", "#TelebirrCBE", "#AddisCorridorDevelopment", "#ECXCoffee", "#GERDPower", "#MInTCoders"].map((k, i) => (
                      <a key={k} href="#" className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-container-low transition-colors group">
                        <div className="flex items-center gap-2">
                          <span className="font-label-sm text-label-sm font-bold text-on-surface-variant w-4">{i + 1}</span>
                          <span className="font-label-md text-label-md text-on-surface group-hover:text-primary font-semibold">{k}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Telegram Bot CTA */}
                <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-primary-container text-[22px]">smart_toy</span>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold">Fast Telegram Push Bot</h4>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md leading-relaxed">Receive verified breaking headlines, FX rate movements, and official policy gazettes directly in your Telegram inbox.</p>
                  <Link href="/alerts" className="w-full flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary py-2.5 rounded-lg font-label-md text-label-md transition-all shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">send</span>
                    <span>Launch @EthioSeraHubBot</span>
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </main>
    </div>
  );
}