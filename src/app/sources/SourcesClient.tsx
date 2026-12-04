"use client";
import { useEffect, useState } from "react";
import type { SourceConfig } from "@/lib/aggregator/types";
import type { Article } from "@/data/news";
import { TENDER_SOURCE_GROUPS } from "@/data/tender-sources";

const FOLLOW_KEY = "ethiohub:followed-sources:v3";
const LEGACY_FOLLOW_KEY = "ethiohub:followed-sources";
const OLD_FOLLOW_KEY = "ethiohub:followed-sources:v2";

export default function SourcesClient({ sources, articles }: { sources: SourceConfig[]; articles: Article[] }) {
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState<"parsed" | "raw">("parsed");
  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");
  // Following is a per-browser choice, remembered in localStorage. By default
  // every active source is followed so the feed is populated on first visit.
  const [followed, setFollowed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_FOLLOW_KEY);
      localStorage.removeItem(OLD_FOLLOW_KEY);
    } catch {
      /* storage disabled */
    }
    try {
      const raw = localStorage.getItem(FOLLOW_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setFollowed(parsed as Record<string, boolean>);
          return;
        }
      }
      // No saved choice yet: follow all active sources by default.
      const all: Record<string, boolean> = {};
      sources.forEach((s) => {
        if (s.enabled) all[s.id] = true;
      });
      setFollowed(all);
      try {
        localStorage.setItem(FOLLOW_KEY, JSON.stringify(all));
      } catch {
        /* storage disabled */
      }
    } catch {
      /* storage disabled */
    }
  }, [sources]);

  // Only feeds that actually ingest belong in the directory; disabled
  // placeholders have nothing to follow.
  const activeSources = sources.filter((s) => s.enabled);

  const filteredSources = activeSources.filter((s) => {
    const matchesCat =
      cat === "all" ||
      (cat === "jobs" && s.pillar === "jobs") ||
      (cat === "news" && s.pillar === "news") ||
      (cat === "ngo" && /ngo|un/i.test(s.name)) ||
      (cat === "gazette" && /gazette|bank/i.test(s.name));
    const matchesQuery = !query || `${s.name} ${s.channel || ""} ${s.url || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const toggleFollow = (id: string) =>
    setFollowed((f) => {
      const next = { ...f, [id]: !f[id] };
      if (!next[id]) delete next[id];
      try {
        localStorage.setItem(FOLLOW_KEY, JSON.stringify(next));
      } catch {
        /* storage disabled: the toggle still works for this page view */
      }
      return next;
    });

  const followedSources = filteredSources.filter((s) => followed[s.id]);
  const discoverSources = filteredSources.filter((s) => !followed[s.id]);

  const renderSource = (s: SourceConfig, isFollowed: boolean) => (
    <div key={s.id} className="channel-card p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-all group flex items-center justify-between gap-space-xs" data-cat={s.pillar}>
      <div className="flex items-center gap-space-sm min-w-0">
        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-primary-container text-on-primary flex items-center justify-center font-bold flex-shrink-0 text-xs">
          {s.kind === "telegram-web" || s.kind === "telegram-group" ? "TG" : "RSS"}
          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-container-lowest ${s.verified ? "bg-secondary-container" : "bg-primary-fixed-dim"}`} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-label-md text-label-md text-on-surface font-bold truncate">{s.name}</span>
            {s.verified && <span className="material-symbols-outlined text-secondary text-[14px]" title="Verified">verified</span>}
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant truncate">
            {s.channel || s.url || s.id} • {s.enabled ? "active" : "disabled"}
          </div>
        </div>
      </div>
      <button
        className={`follow-btn px-space-sm py-1 rounded-full font-label-sm text-label-sm font-semibold shadow-xs hover:bg-surface-container transition-all whitespace-nowrap ${isFollowed ? "bg-surface-container-lowest text-primary" : "bg-primary-container text-on-primary"}`}
        onClick={() => toggleFollow(s.id)}
        type="button"
      >
        {isFollowed ? "Following" : "+ Follow"}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        <div className="max-w-[1440px] mx-auto px-margin py-space-lg">
          {/* Top Telemetry & Banner */}
          <section className="mb-space-lg">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md mb-space-md">
              <div>
                <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-surface-container-high text-primary-container mb-space-xs font-label-sm text-label-sm">
                  <span className="w-2 h-2 rounded-full bg-secondary-container animate-ping" />
                  <span>HIGH-THROUGHPUT PIPELINE</span>
                  <span className="text-outline">•</span>
                  <span>ETHIO TELECOM FIBER INGEST</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">
                  Source Feeds &amp; Channel Aggregator
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl mt-1">
                  Real-time intake stream monitor. Follow verified Ethiopian Telegram channels, organizational career boards, and newsrooms with customizable filtering.
                </p>
              </div>
              <div className="flex items-center gap-space-sm flex-shrink-0">
                <button
                  className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-xl bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container transition-all font-label-md text-label-md"
                  onClick={() => setPaused(!paused)}
                  type="button"
                >
                  <span className={`material-symbols-outlined text-[18px] ${paused ? "text-error" : "text-primary-container"}`}>{paused ? "pause_circle" : "sync"}</span>
                  <span>{paused ? "Sync Paused" : "Syncing Active"}</span>
                </button>
                <button
                  className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-xl bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-all shadow-sm"
                  onClick={() => {}}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Index Channel</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm">
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Synced Sources</div>
                  <div className="font-headline-md text-headline-md text-primary font-bold mt-0.5">{activeSources.length} Channels</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary-fixed/40 flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">hub</span>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Posts Processed Today</div>
                  <div className="font-headline-md text-headline-md text-secondary font-bold mt-0.5">{articles.length} Items</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-secondary-fixed/50 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">dynamic_feed</span>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Average Ingest Delay</div>
                  <div className="font-headline-md text-headline-md text-on-surface font-bold mt-0.5">&lt; 35 seconds</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">bolt</span>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Spam &amp; Scam Filter</div>
                  <div className="flex items-center gap-1 font-headline-md text-headline-md text-primary-container font-bold mt-0.5">
                    <span>Zero Spam</span>
                    <span className="material-symbols-outlined text-primary-container text-[18px]">verified_user</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary-fixed/30 flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">shield</span>
                </div>
              </div>
            </div>
          </section>

          {/* Controls */}
          <section className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm mb-space-lg flex flex-col lg:flex-row items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-xs overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0" id="filterTabs">
              {[
                { id: "all", label: `All Sources (${activeSources.length})` },
                { id: "jobs", label: `Telegram Job Channels (${activeSources.filter((s) => s.pillar === "jobs").length})` },
                { id: "ngo", label: `NGO & Dev Feeds (${activeSources.filter((s) => /ngo|un/i.test(s.name)).length})` },
                { id: "news", label: `Newsrooms & Media (${activeSources.filter((s) => s.pillar === "news").length})` },
                { id: "gazette", label: `Gov Gazettes (${activeSources.filter((s) => /gazette|bank/i.test(s.name)).length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  className={`px-space-md py-1.5 rounded-full font-label-md text-label-md whitespace-nowrap tab-btn ${cat === t.id ? "bg-primary-container text-on-primary shadow-sm" : "bg-surface-container text-on-surface-variant hover:text-on-surface"}`}
                  onClick={() => setCat(t.id)}
                  type="button"
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-space-md w-full lg:w-auto">
              <div className="relative w-full sm:w-80">
                <span className="material-symbols-outlined absolute left-space-sm top-2.5 text-outline text-[18px]">search</span>
                <input
                  className="w-full pl-9 pr-space-md py-1.5 bg-surface-container-low rounded-xl text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-container transition-all"
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by name, @handle, topic..."
                  type="text"
                  value={query}
                />
              </div>
              <div className="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-xl w-full sm:w-auto justify-center">
                <button
                  className={`flex items-center gap-1 px-space-sm py-1 rounded-lg font-label-sm text-label-sm transition-all ${view === "parsed" ? "bg-surface-container-lowest text-primary font-bold shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
                  onClick={() => setView("parsed")}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">view_agenda</span>
                  <span>Structured Cards</span>
                </button>
                <button
                  className={`flex items-center gap-1 px-space-sm py-1 rounded-lg font-label-sm text-label-sm transition-all ${view === "raw" ? "bg-surface-container-lowest text-primary font-bold shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
                  onClick={() => setView("raw")}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">terminal</span>
                  <span>Raw Telegram</span>
                </button>
              </div>
            </div>
          </section>

          {/* Two-column */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Left directory */}
            <aside className="lg:col-span-4 flex flex-col gap-space-md">
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                <div className="flex items-center justify-between pb-space-sm mb-space-sm">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Followed Sources</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Verified index pipeline</p>
                  </div>
                  <span className="px-space-xs py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-[10px] font-bold">
                    {followedSources.length} ACTIVE NOW
                  </span>
                </div>
                <div className="flex flex-col gap-space-xs" id="directoryList">
                  {followedSources.length === 0 ? (
                    <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low rounded-xl p-space-sm">
                      You are not following any source yet. Choose one below to follow it.
                    </p>
                  ) : (
                    followedSources.map((s) => renderSource(s, true))
                  )}
                </div>
                {discoverSources.length > 0 && (
                  <div className="mt-space-md pt-space-sm border-t border-black/5">
                    <div className="flex items-center justify-between mb-space-xs">
                      <h3 className="font-label-md text-label-md text-on-surface font-bold">Discover sources</h3>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">{discoverSources.length} available</span>
                    </div>
                    <div className="flex flex-col gap-space-xs max-h-[430px] overflow-y-auto pr-1">
                      {discoverSources.map((s) => renderSource(s, false))}
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                <div className="flex items-center justify-between mb-space-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">Hourly Stream Volume</span>
                  <span className="font-calendar-dual text-calendar-dual text-primary font-bold">482 ms ping</span>
                </div>
                <div className="w-full h-20 pt-2 flex items-end gap-1.5 justify-between">
                  {[30, 45, 75, 90, 100, 65, 50, 80].map((h, i) => (
                    <div key={i} className={`w-full rounded-t ${i === 4 ? "bg-primary-container shadow-xs" : i === 7 ? "bg-secondary" : "bg-surface-container hover:bg-primary-container transition-colors"}`} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="flex justify-between items-center text-[10px] text-on-surface-variant mt-2 font-calendar-dual">
                  <span>08:00 EAT</span>
                  <span>Addis Peak Hour</span>
                  <span className="text-primary font-bold">15:45 EAT (Live)</span>
                </div>
              </div>
            </aside>

            {/* Right feed */}
            <main className="lg:col-span-8 flex flex-col gap-space-md relative">
              <div className="flex items-center justify-between px-space-xs">
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary" />
                  </span>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">Live Incoming Post Stream</h2>
                  <span className="text-on-surface-variant font-body-sm text-body-sm hidden sm:inline">(Auto-sync enabled)</span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Sort:</span>
                  <select className="bg-surface-container-low text-on-surface font-label-sm text-label-sm px-space-sm py-1 rounded-xl outline-none cursor-pointer">
                    <option>Latest First (Instant)</option>
                    <option>High Verification Only</option>
                    <option>Jobs &amp; Vacancies Only</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-space-md" id="postsFeedContainer">
                {articles.slice(0, 8).map((a) => (
                  <article key={a.id} className="feed-item bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-start justify-between gap-space-sm mb-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-container flex items-center justify-center flex-shrink-0 text-on-primary font-bold text-xs">
                          {(a.publisher || "?").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-label-md text-label-md text-on-surface font-bold">{a.publisher}</span>
                            {a.topStory && <span className="material-symbols-outlined text-secondary text-[16px]">verified</span>}
                            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-[11px]">{a.category}</span>
                          </div>
                          <div className="flex items-center gap-space-xs font-calendar-dual text-calendar-dual text-on-surface-variant">
                            <span>{a.published}</span>
                            <span>•</span>
                            <span className="text-primary-container font-semibold">{a.region}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-xs">
                        <button className="p-1.5 text-on-surface-variant hover:text-secondary rounded-lg hover:bg-surface-container transition-colors" title="Bookmark Post" type="button">
                          <span className="material-symbols-outlined text-[20px]">bookmark</span>
                        </button>
                        <a className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg hover:bg-surface-container transition-colors" href={a.link} rel="noopener noreferrer" target="_blank" title="View in Telegram">
                          <span className="material-symbols-outlined text-[20px]">send</span>
                        </a>
                      </div>
                    </div>
                    <div className="post-structured mb-space-sm">
                      {view === "parsed" ? (
                        <>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">{a.headline}</h3>
                          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{a.summary}</p>
                          {a.image && (
                            <img alt={a.headline} className="mt-space-sm rounded-xl w-full object-cover max-h-56" src={a.image} />
                          )}
                        </>
                      ) : (
                        <div className="p-space-sm bg-surface-container rounded-xl font-body-sm text-body-sm text-on-surface font-mono whitespace-pre-line mb-space-sm">
                          {a.headline}
                          {"\n\n"}
                          {a.summary}
                          {"\n\n"}
                          {a.link}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-primary">#{a.category}</span>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-primary">#{a.language}</span>
                      </div>
                      <a className="px-space-sm py-1 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm flex items-center gap-1 transition-colors" href={a.link} rel="noopener noreferrer" target="_blank">
                        <span>View in Telegram</span>
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <div className="sticky bottom-6 left-0 right-0 z-20 flex justify-center mt-space-md" id="incomingPill">
                <button className="bg-primary text-on-primary px-space-lg py-2.5 rounded-full shadow-xl hover:bg-primary-container flex items-center gap-space-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0" id="loadMoreBtn" type="button">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-fixed-dim animate-pulse" />
                  <span className="font-label-md text-label-md font-bold">3 new posts incoming</span>
                  <span className="material-symbols-outlined text-[18px]">keyboard_double_arrow_up</span>
                </button>
              </div>
            </main>
          </div>

          {/* Verified tender sources */}
          <section className="mt-space-lg flex flex-col gap-space-md">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline-md text-headline-md text-on-surface font-extrabold">Verified Tender Source Directory</h2>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-3xl">
                Curated procurement sources (e-GP, PPA, PPS, MoF, public enterprises, UN/international orgs, regional governments). Many do not expose RSS — browse their official pages directly. All links open in a new tab.
              </p>
            </div>
            <div className="flex flex-col gap-space-md">
              {TENDER_SOURCE_GROUPS.map((g) => (
                <div key={g.title} className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">{g.title}</h3>
                    {g.description && <p className="text-[12px] text-on-surface-variant leading-relaxed">{g.description}</p>}
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    {g.items.map((it) => (
                      <div key={it.name + it.url} className="channel-card p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-all group flex items-center justify-between gap-space-xs">
                        <div className="flex items-center gap-space-sm min-w-0">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-primary-container text-on-primary flex items-center justify-center font-bold flex-shrink-0 text-xs">
                            WEB
                            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-container-lowest ${it.priority === "high" ? "bg-secondary-container" : "bg-primary-fixed-dim"}`} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="font-label-md text-label-md text-on-surface font-bold truncate">{it.name}</span>
                              {it.priority === "high" && <span className="material-symbols-outlined text-secondary text-[14px]" title="Verified">verified</span>}
                            </div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant truncate">
                              {it.note || "Verified procurement source"} • {it.priority === "high" ? "high priority" : "medium priority"}
                            </div>
                          </div>
                        </div>
                        <a
                          href={it.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="follow-btn px-space-sm py-1 rounded-full font-label-sm text-label-sm font-semibold shadow-xs hover:bg-surface-container transition-all whitespace-nowrap bg-primary-container text-on-primary inline-flex items-center gap-1"
                        >
                          Open <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}