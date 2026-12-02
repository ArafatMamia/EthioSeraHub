"use client";
import { useEffect, useRef, useState } from "react";
import type { Job } from "@/data/jobs";
import type { Article } from "@/data/news";
import type { AlertPreferences, CustomRule, RuleKey } from "@/lib/alerts/preferences";
import { countdownLabel, jobEmployer } from "@/data/jobs";

type BotStatus = {
  configured: boolean;
  mode: string;
  webhookUrl: string;
  pendingUpdates: number;
  lastError: string | null;
  subscribers: number;
  secretProtected: boolean;
};

const BOT_HANDLE = "@EthioSeraHubBot";
const BOT_LINK = "https://t.me/EthioSeraHubBot";

const DEFAULT_PREFERENCES: AlertPreferences = {
  paused: false,
  cadence: "instant",
  quietHours: true,
  digest: { jobs: true, news: true, currency: true, tenders: false },
  disabledRules: [],
  rules: [],
  updatedAt: "",
};

export default function AlertsPage() {
  const [prefs, setPrefs] = useState<AlertPreferences | null>(null);
  const [status, setStatus] = useState<BotStatus | null>(null);
  const [liveJobs, setLiveJobs] = useState<Job[]>([]);
  const [liveArticles, setLiveArticles] = useState<Article[]>([]);
  const [toast, setToast] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [form, setForm] = useState({ keywords: "", excluded: "", sector: "Information Technology & Telecom", region: "Addis Ababa (Bole, Kazanchis, Piassa)", minSalary: "" });

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [p, s, j, n] = await Promise.all([
          fetch("/api/alerts/preferences", { cache: "no-store" }).then((r) => r.json()),
          fetch("/api/telegram/webhook", { cache: "no-store" }).then((r) => r.json()),
          fetch("/api/jobs", { cache: "no-store" }).then((r) => r.json()),
          fetch("/api/articles", { cache: "no-store" }).then((r) => r.json()),
        ]);
        if (!live) return;
        setPrefs(p);
        setStatus(s);
        setLiveJobs(Array.isArray(j?.jobs) ? j.jobs : []);
        setLiveArticles(Array.isArray(n?.articles) ? n.articles : []);
      } catch {
        /* the page renders with its defaults */
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const flash = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 4000);
  };

  /** One notice at a time: a later save must not be wiped by an earlier timer. */
  const notify = (message: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  };

  const save = async (patch: Partial<AlertPreferences>, note = "Saved.") => {
    const next: AlertPreferences = { ...(prefs || DEFAULT_PREFERENCES), ...patch } as AlertPreferences;
    setPrefs(next);
    setBusy(true);
    try {
      const res = await fetch("/api/alerts/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "save failed");
      setPrefs(data.preferences);
      notify(note);
    } catch {
      notify("Could not save — the server rejected the change.");
    } finally {
      setBusy(false);
    }
  };

  const toggleRule = (key: RuleKey) => {
    const base = prefs || DEFAULT_PREFERENCES;
    const on = !base.disabledRules.includes(key);
    const disabledRules = on ? [...base.disabledRules, key] : base.disabledRules.filter((k) => k !== key);
    void save({ disabledRules }, on ? "Rule paused." : "Rule resumed.");
  };

  const resetAll = () => {
    void save({ ...DEFAULT_PREFERENCES }, "Preferences reset to defaults.");
  };

  const sendTest = async () => {
    setToast("Sending…");
    try {
      const res = await fetch("/api/alerts/test", { method: "POST" });
      const data = await res.json();
      if (data?.ok && data.sent > 0) flash(`Test sent to ${data.sent} subscriber${data.sent === 1 ? "" : "s"}.`);
      else if (data?.reason === "no-subscribers") flash(`No subscriber yet — open ${BOT_HANDLE} and send /start.`);
      else if (data?.reason === "not-configured") flash("Bot token is missing on the server.");
      else flash("The test could not be delivered.");
    } catch {
      flash("The test could not be delivered.");
    }
  };

  const addRule = (e: React.FormEvent) => {
    e.preventDefault();
    const base = prefs || DEFAULT_PREFERENCES;
    const keywords = form.keywords.replace(/\s+/g, " ").trim();
    if (!keywords) {
      notify("Add a keyword or title first.");
      return;
    }
    if (base.rules.length >= 20) {
      notify("Limit reached — remove a rule first.");
      return;
    }
    const rule: CustomRule = {
      id: `rule-${Date.now()}`,
      keywords,
      excluded: form.excluded.trim(),
      sector: form.sector,
      region: form.region,
      minSalary: form.minSalary.trim(),
      channels: ["telegram"],
    };
    void save({ rules: [...base.rules, rule] }, "Trigger rule registered.");
    setForm({ ...form, keywords: "", excluded: "", minSalary: "" });
  };

  const removeRule = (id: string) => {
    const base = prefs || DEFAULT_PREFERENCES;
    void save({ rules: base.rules.filter((r) => r.id !== id) }, "Rule removed.");
  };

  const connected = Boolean(status?.configured) && !status?.lastError;
  const paused = Boolean(prefs?.paused);
  const ruleOn = (key: RuleKey) => !(prefs?.disabledRules || []).includes(key);
  const itJobs = liveJobs.filter((j) => /information technology/i.test(j.category)).length;
  const ngoJobs = liveJobs.filter((j) => /development and ngo/i.test(j.category)).length;
  const topJobs = liveJobs.slice(0, 3);
  const topNews = liveArticles.slice(0, 2);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const digest = prefs?.digest || DEFAULT_PREFERENCES.digest;

  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#131b2e]">
      <main className="w-full pt-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col w-full">
            {/* Top Command & Connection Matrix */}
            <div className="relative overflow-hidden rounded-xl bg-white p-6 shadow-sm mb-6">
              <div className="absolute -right-16 -top-16 w-96 h-96 rounded-full bg-gradient-to-br from-[#b0f1c7]/30 to-[#f2f3ff] pointer-events-none blur-3xl" />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b0f1c7] text-[#0f5132] text-[11px] font-semibold uppercase tracking-wider">
                      <span className="material-symbols-outlined text-[14px]">bolt</span> Real-Time Webhook Engine
                    </span>
                    <span className="text-[#c0c9c0]">•</span>
                    <span className="text-[11px] text-[#404942]">East Africa Time (UTC+3)</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-[#131b2e] tracking-tight" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>
                    Personalized Alerts &amp; Telegram Bot Integration
                  </h1>
                  <p className="text-sm text-[#404942] mt-1">
                    Configure instant notification triggers, connect your Telegram account (<code className="bg-[#f2f3ff] text-[#0f5132] px-1.5 py-0.5 rounded font-semibold text-xs">@EthioSeraHubBot</code>), and customize your daily morning digest.
                  </p>
                </div>
                {/* Sync Health Pill */}
                <div className="flex items-center gap-2 bg-[#f2f3ff] p-3 rounded-xl">
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-white text-[#003820]">
                    <span className="material-symbols-outlined text-[24px]">send</span>
                    <span className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full ${paused ? "bg-[#fe932c]" : connected ? "bg-[#95d4ac]" : "bg-[#c0c9c0]"}`} />
                  </div>
                  <div className="flex flex-col pr-2">
                    <div className="flex items-center gap-1 text-sm text-[#131b2e]">
                      <span>Connected: <strong>{BOT_HANDLE}</strong></span>
                      <span className="material-symbols-outlined text-[16px] text-[#003820]">verified</span>
                    </div>
                    <span className="text-xs text-[#404942]">
                      {status
                        ? `${status.subscribers} subscriber${status.subscribers === 1 ? "" : "s"} • ${paused ? "paused" : `${status.mode} mode`}`
                        : "Reading live status…"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 pl-2">
                    <button
                      onClick={() => void save({ paused: !paused }, paused ? "Alerts resumed." : "Alerts paused.")}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${paused ? "bg-[#fe932c] text-[#663500]" : "bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#131b2e]"}`}
                      type="button"
                    >
                      {paused ? "Resume" : "Pause"}
                    </button>
                    <button onClick={resetAll} className="p-1 rounded text-[#707971] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/20 transition-colors" title="Reset preferences" type="button">
                      <span className="material-symbols-outlined text-[18px]">power_settings_new</span>
                    </button>
                  </div>
                </div>
              </div>
              {/* Active Banner Substrip */}
              <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2 bg-[#f2f3ff]/70 px-4 py-2 rounded-lg">
                <div className="flex items-center gap-2 text-[#131b2e]">
                  <span className="material-symbols-outlined text-[#003820] text-[18px]">check_circle</span>
                  <span className="text-sm font-semibold">
                    Telegram Bot Status:{" "}
                    {status
                      ? status.configured
                        ? `Connected to ${BOT_HANDLE} • ${status.lastError ? "Needs attention" : paused ? "Notifications paused" : "Notifications Active ✓"}`
                        : "Token missing — add TELEGRAM_BOT_TOKEN to go live"
                      : "Reading live status…"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-[#404942]">
                  <span>Channel: <strong className="text-[#131b2e]">Direct Secure Bot</strong></span>
                  <span>Mode: <strong className="text-[#0f5132]">{status ? status.mode : "…"}</strong></span>
                  <span>Subscribers: <strong className="text-[#131b2e]">{status ? status.subscribers : "…"}</strong></span>
                </div>
              </div>
            </div>

            {/* Primary 3-Column Dashboard Matrix */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* CARD 1 */}
              <div className="xl:col-span-4 flex flex-col gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#f2f3ff] flex items-center justify-center text-[#003820]">
                        <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-[#131b2e]" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>Telegram Bot Sync</h2>
                        <span className="text-xs text-[#0f5132] font-semibold">@EthioSeraHubBot</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#e2e7ff] text-xs text-[#404942]">Live</span>
                  </div>
                  <div className="bg-[#f2f3ff] p-4 rounded-xl flex items-center gap-4 mb-4">
                    <a
                      className="w-24 h-24 bg-white p-2 rounded-lg flex-shrink-0 flex items-center justify-center shadow-sm overflow-hidden"
                      href={BOT_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Scan to open @EthioSeraHubBot"
                    >
                      <img alt="QR code for @EthioSeraHubBot" className="w-full h-full object-contain" src="/bot-qr.webp" />
                    </a>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#131b2e]">Instant Mobile Link</div>
                      <p className="text-xs text-[#404942] mt-0.5">Scan to pair or open directly in Telegram app.</p>
                      <a className="mt-2 inline-flex items-center gap-1 text-xs text-[#003820] hover:underline break-all" href={BOT_LINK} target="_blank">
                        <span>t.me/EthioSeraHubBot</span>
                        <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                      </a>
                    </div>
                  </div>
                  {/* Cadence */}
                  <div className="space-y-2 mb-4" id="cadence">
                    <label className="block text-sm font-semibold text-[#131b2e]">Alert Delivery Cadence</label>
                    <label className="flex items-start gap-3 p-3 rounded-lg bg-[#f2f3ff] hover:bg-[#e2e7ff] cursor-pointer transition-colors">
                      <input checked={prefs?.cadence === "instant"} onChange={() => void save({ cadence: "instant" }, "Cadence: instant.")} className="mt-1 accent-[#0f5132]" name="delivery_cadence" type="radio" value="instant" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[#131b2e]">Instant Push Notification</span>
                          <span className="px-1.5 py-0.5 bg-[#b0f1c7] text-[#0f5132] rounded text-[10px] font-bold">Fastest</span>
                        </div>
                        <p className="text-xs text-[#404942]">Fires as soon as a post is ingested from any enabled channel.</p>
                      </div>
                    </label>
                    <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <input checked={prefs?.cadence === "hourly"} onChange={() => void save({ cadence: "hourly" }, "Cadence: hourly.")} className="mt-1 accent-[#0f5132]" name="delivery_cadence" type="radio" value="hourly" />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-[#131b2e]">Hourly Consolidated Batch</span>
                        <p className="text-xs text-[#404942]">Batched alerts delivered at the top of the hour to minimize noise.</p>
                      </div>
                    </label>
                    <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <input checked={prefs?.cadence === "twice_daily"} onChange={() => void save({ cadence: "twice_daily" }, "Cadence: twice daily.")} className="mt-1 accent-[#0f5132]" name="delivery_cadence" type="radio" value="twice_daily" />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-[#131b2e]">Twice Daily Briefing</span>
                        <p className="text-xs text-[#404942]">Morning (08:00 AM) and Evening (06:00 PM) East Africa Time.</p>
                      </div>
                    </label>
                  </div>
                  {/* Quiet Hours */}
                  <div className="bg-[#f2f3ff] p-3 rounded-xl mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-[#404942]">bedtime</span>
                        <span className="text-sm font-semibold text-[#131b2e]">Quiet Hours (DND)</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input checked={Boolean(prefs?.quietHours)} onChange={() => void save({ quietHours: !prefs?.quietHours }, prefs?.quietHours ? "Quiet hours off." : "Quiet hours on.")} className="sr-only peer" type="checkbox" />
                        <div className="w-9 h-5 bg-[#c0c9c0] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0f5132]" />
                      </label>
                    </div>
                    <p className="text-xs text-[#404942]">
                      Mute notifications between <strong className="text-[#131b2e]">10:00 PM – 7:00 AM (EAT)</strong>. Critical breaking alerts still accumulate silently.
                    </p>
                  </div>
                  <button
                    onClick={sendTest}
                    className="w-full flex items-center justify-center gap-2 bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#131b2e] py-2.5 px-4 rounded-lg text-sm font-semibold transition-all active:scale-[0.99]"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#003820]">send_and_archive</span>
                    <span>Send Test Notification to my Telegram</span>
                  </button>
                  {toast && (
                    <div className="mt-2 text-center text-xs text-[#0f5132]">{toast}</div>
                  )}
                </div>
                {/* Telemetry */}
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-wider text-[#707971]">Telemetry Pipeline</span>
                    <span className="text-xs text-[#0f5132] font-semibold">{connected ? "Live Socket" : "Offline"}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#f2f3ff] p-2 rounded-lg">
                      <span className="text-lg font-bold text-[#131b2e] block">{liveJobs.length}</span>
                      <span className="text-[10px] text-[#404942]">Live Jobs</span>
                    </div>
                    <div className="bg-[#f2f3ff] p-2 rounded-lg">
                      <span className="text-lg font-bold text-[#003820] block">{liveArticles.length}</span>
                      <span className="text-[10px] text-[#404942]">Headlines</span>
                    </div>
                    <div className="bg-[#f2f3ff] p-2 rounded-lg">
                      <span className="text-lg font-bold text-[#904d00] block">{status ? status.subscribers : "…"}</span>
                      <span className="text-[10px] text-[#404942]">Subscribers</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2 */}
              <div className="xl:col-span-5 flex flex-col gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[#131b2e]" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>Custom Alert Triggers</h2>
                      <p className="text-xs text-[#404942]">Granular matchers listening across national boards and channels.</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#b0f1c7] text-[#0f5132] text-xs font-semibold">3 Focus Areas</span>
                  </div>
                  <div className="space-y-3 mb-6">
                    {/* Rule A */}
                    <div className={`p-4 bg-[#f2f3ff] rounded-xl hover:bg-[#e2e7ff] transition-colors ${ruleOn("it") ? "" : "opacity-60"}`}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#003820]" />
                          <span className="text-sm font-bold text-[#131b2e]">Software Engineering &amp; IT</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded bg-white text-[#0f5132] text-[11px] font-semibold">{ruleOn("it") ? `${itJobs} live` : "off"}</span>
                          <button onClick={() => toggleRule("it")} className="text-[#707971] hover:text-[#131b2e] p-1" title={ruleOn("it") ? "Pause rule" : "Resume rule"} type="button"><span className="material-symbols-outlined text-[16px]">tune</span></button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#404942] mt-1">
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Addis Ababa or Remote</span>
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Min: 50,000 ETB</span>
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#707971]">Excludes: Internship</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 text-[#404942] text-[11px]">
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-[#003820]">send</span> {ruleOn("it") ? "Routed to Telegram" : "Not routed"}</span>
                      </div>
                    </div>
                    {/* Rule B */}
                    <div className={`p-4 bg-[#f2f3ff] rounded-xl hover:bg-[#e2e7ff] transition-colors ${ruleOn("ngo") ? "" : "opacity-60"}`}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#904d00]" />
                          <span className="text-sm font-bold text-[#131b2e]">NGO &amp; UN Development Opportunities</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded bg-white text-[#904d00] text-[11px] font-semibold">{ruleOn("ngo") ? `${ngoJobs} live` : "off"}</span>
                          <button onClick={() => toggleRule("ngo")} className="text-[#707971] hover:text-[#131b2e] p-1" title={ruleOn("ngo") ? "Pause rule" : "Resume rule"} type="button"><span className="material-symbols-outlined text-[16px]">tune</span></button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#404942] mt-1">
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Orgs: UNDP, UNICEF, WHO</span>
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Grade: P3 / NO-B+</span>
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Nationwide</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 text-[#404942] text-[11px]">
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-[#003820]">send</span> {ruleOn("ngo") ? "Routed to Telegram + Email" : "Not routed"}</span>
                      </div>
                    </div>
                    {/* Rule C */}
                    <div className={`p-4 bg-[#f2f3ff] rounded-xl hover:bg-[#e2e7ff] transition-colors ${ruleOn("news") ? "" : "opacity-60"}`}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#680005]" />
                          <span className="text-sm font-bold text-[#131b2e]">Breaking Ethiopian Economic &amp; FX News</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded bg-white text-[#93000b] text-[11px] font-semibold">{ruleOn("news") ? `${liveArticles.length} live` : "off"}</span>
                          <button onClick={() => toggleRule("news")} className="text-[#707971] hover:text-[#131b2e] p-1" title={ruleOn("news") ? "Pause rule" : "Resume rule"} type="button"><span className="material-symbols-outlined text-[16px]">tune</span></button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#404942] mt-1">
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">@TikvahEthiopia, National Bank</span>
                        <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Keywords: FX rate, Birr, CBE, Directive</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 text-[#404942] text-[11px]">
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-[#003820]">notifications_active</span> {ruleOn("news") ? "High Priority Flash" : "Not routed"}</span>
                      </div>
                    </div>
                    {/* Custom rules */}
                    {(prefs?.rules || []).map((rule) => (
                      <div key={rule.id} className="p-4 bg-[#f2f3ff] rounded-xl hover:bg-[#e2e7ff] transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#0f5132]" />
                            <span className="text-sm font-bold text-[#131b2e] break-all">{rule.keywords}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="px-2 py-0.5 rounded bg-white text-[#0f5132] text-[11px] font-semibold">custom</span>
                            <button onClick={() => removeRule(rule.id)} className="text-[#707971] hover:text-[#93000b] p-1" title="Delete rule" type="button"><span className="material-symbols-outlined text-[16px]">delete</span></button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#404942] mt-1">
                          <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">{rule.sector}</span>
                          <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">{rule.region}</span>
                          {rule.minSalary && <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#131b2e]">Min: {rule.minSalary} ETB</span>}
                          {rule.excluded && <span className="bg-white px-2 py-0.5 rounded text-[11px] text-[#707971]">Excludes: {rule.excluded}</span>}
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-1 text-[#404942] text-[11px]">
                          <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-[#003820]">send</span> Routed to Telegram</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Create new rule form */}
                  <div className="bg-[#f2f3ff] p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold text-[#131b2e] flex items-center gap-1" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>
                        <span className="material-symbols-outlined text-[20px] text-[#003820]">add_circle</span> Create New Alert Rule
                      </h3>
                      <span className="text-xs text-[#404942]">{prefs ? `${prefs.rules.length} saved` : "Live Parser Sync"}</span>
                    </div>
                    <form className="space-y-3" onSubmit={addRule}>
                      <div>
                        <label className="block text-xs font-semibold text-[#131b2e] mb-1">Target Keywords or Title</label>
                        <input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} className="w-full bg-white px-3 py-2 rounded text-sm text-[#131b2e] placeholder:text-[#707971] outline-none" placeholder="e.g. Senior Data Analyst, Python, Agritech" type="text" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#131b2e] mb-1">Excluded Negative Terms</label>
                          <input value={form.excluded} onChange={(e) => setForm({ ...form, excluded: e.target.value })} className="w-full bg-white px-3 py-2 rounded text-sm text-[#131b2e] placeholder:text-[#707971] outline-none" placeholder="e.g. Unpaid, 0-year, Driver" type="text" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#131b2e] mb-1">Sector Classification</label>
                          <select value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} className="w-full bg-white px-3 py-2 rounded text-sm text-[#131b2e] outline-none">
                            <option>Banking, Finance &amp; FinTech</option>
                            <option>Information Technology &amp; Telecom</option>
                            <option>NGO, UN &amp; Civic Development</option>
                            <option>Healthcare &amp; Pharmaceuticals</option>
                            <option>Logistics, Export &amp; Manufacturing</option>
                            <option>Government &amp; Public Sector</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#131b2e] mb-1">Ethiopian Region / City</label>
                          <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="w-full bg-white px-3 py-2 rounded text-sm text-[#131b2e] outline-none">
                            <option>Addis Ababa (Bole, Kazanchis, Piassa)</option>
                            <option>Oromia (Sheger, Adama, Bishoftu)</option>
                            <option>Amhara (Bahir Dar, Gondar)</option>
                            <option>Sidama (Hawassa)</option>
                            <option>Tigray (Mekelle)</option>
                            <option>Somali (Jigjiga)</option>
                            <option>Dire Dawa Free Trade Area</option>
                            <option>Remote (Nationwide / Diaspora)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#131b2e] mb-1">Minimum Compensation (ETB)</label>
                          <input value={form.minSalary} onChange={(e) => setForm({ ...form, minSalary: e.target.value })} className="w-full bg-white px-3 py-2 rounded text-sm text-[#131b2e] placeholder:text-[#707971] outline-none" placeholder="40000" type="number" />
                        </div>
                      </div>
                      <button disabled={busy} className="w-full mt-2 bg-[#0f5132] hover:bg-[#003820] disabled:opacity-60 text-white py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-1" type="submit">
                        <span className="material-symbols-outlined text-[18px]">save</span>
                        <span>Register Trigger Rule</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* CARD 3 */}
              <div className="xl:col-span-3 flex flex-col gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-lg font-bold text-[#131b2e]" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>Daily Pulse Preview</h2>
                      <p className="text-xs text-[#404942]">Morning telegram delivery at 08:00 AM EAT</p>
                    </div>
                    <span className="material-symbols-outlined text-[#904d00] text-[24px]">sunny</span>
                  </div>
                  {/* Telegram mockup */}
                  <div className="relative bg-[#f2f3ff] rounded-2xl p-4 mb-4 overflow-hidden shadow-sm">
                    <div className="flex items-center gap-2 mb-2 pb-2 bg-white/80 -mx-4 -mt-4 px-4 pt-2">
                      <div className="w-6 h-6 rounded-full bg-[#b0f1c7] flex items-center justify-center text-[#0f5132]">
                        <span className="material-symbols-outlined text-[14px]">smart_toy</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#131b2e] truncate">EthioSeraHub Pulse Bot</div>
                        <div className="text-[10px] text-[#707971]">bot • official</div>
                      </div>
                      <span className="text-[10px] text-[#707971]">08:00 AM</span>
                    </div>
                    <div className="space-y-2 text-sm text-[#131b2e]">
                      <p className="font-medium">
                        ☀️ <strong className="text-[#0f5132]">Good morning!</strong> Here is your <span className="underline decoration-[#904d00]">EthioSeraHub Daily Pulse</span> for <strong suppressHydrationWarning>{today}</strong>:
                      </p>
                      {digest.jobs && (
                        <div className="pt-1">
                          <p className="text-xs font-bold text-[#131b2e] flex items-center gap-1">💼 Top 3 Matching Jobs:</p>
                          {topJobs.length === 0 ? (
                            <p className="text-xs text-[#404942] pl-1">No live listings right now.</p>
                          ) : (
                            <ol className="list-decimal list-inside pl-1 space-y-0.5 text-xs text-[#131b2e]">
                              {topJobs.map((job) => (
                                <li key={job.id}>
                                  <span className="font-semibold text-[#003820]">{job.title}</span>
                                  {" — "}
                                  {jobEmployer(job) || "Employer not stated"}
                                  {countdownLabel(job.deadline) ? <span className="text-[#404942]"> ({countdownLabel(job.deadline)})</span> : null}
                                </li>
                              ))}
                            </ol>
                          )}
                        </div>
                      )}
                      {digest.news && (
                        <div className="pt-1">
                          <p className="text-xs font-bold text-[#131b2e] flex items-center gap-1">📰 Key News You Need:</p>
                          {topNews.length === 0 ? (
                            <p className="text-xs text-[#404942] pl-1">No headlines right now.</p>
                          ) : (
                            <ul className="list-disc list-inside pl-1 space-y-0.5 text-xs text-[#404942]">
                              {topNews.map((article) => (
                                <li key={article.id}>{article.headline}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                      <div className="pt-2">
                        <div className="bg-white p-2 rounded text-[11px] text-[#404942] font-mono">
                          👉 Tap below to view on web or reply <code className="text-[#003820] font-bold">/jobs</code>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-2">
                        <a className="bg-white hover:bg-[#f2f3ff] text-[#003820] text-[11px] py-1.5 px-2 rounded font-semibold text-center transition-colors" href="/jobs">Open Web Hub</a>
                        <a className="bg-white hover:bg-[#f2f3ff] text-[#131b2e] text-[11px] py-1.5 px-2 rounded font-semibold text-center transition-colors" href="/search">Filter Settings</a>
                      </div>
                    </div>
                  </div>
                  {/* Digest toggles */}
                  <div className="space-y-1 mb-4">
                    <span className="block text-sm font-semibold text-[#131b2e] mb-1">Digest Inclusions</span>
                    <label className="flex items-center justify-between p-2 rounded hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <span className="text-sm text-[#131b2e] flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-[#003820]">work</span> Include Job Matches
                      </span>
                      <input checked={digest.jobs} onChange={() => void save({ digest: { ...digest, jobs: !digest.jobs } }, digest.jobs ? "Jobs removed from digest." : "Jobs added to digest.")} className="w-4 h-4 accent-[#0f5132]" type="checkbox" />
                    </label>
                    <label className="flex items-center justify-between p-2 rounded hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <span className="text-sm text-[#131b2e] flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-[#904d00]">newspaper</span> Include Breaking News Highlights
                      </span>
                      <input checked={digest.news} onChange={() => void save({ digest: { ...digest, news: !digest.news } }, digest.news ? "News removed from digest." : "News added to digest.")} className="w-4 h-4 accent-[#0f5132]" type="checkbox" />
                    </label>
                    <label className="flex items-center justify-between p-2 rounded hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <span className="text-sm text-[#131b2e] flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-[#404942]">currency_exchange</span> Include Currency Rates (ETB/USD/EUR)
                      </span>
                      <input checked={digest.currency} onChange={() => void save({ digest: { ...digest, currency: !digest.currency } }, digest.currency ? "Currency rates removed." : "Currency rates added.")} className="w-4 h-4 accent-[#0f5132]" type="checkbox" />
                    </label>
                    <label className="flex items-center justify-between p-2 rounded hover:bg-[#f2f3ff] cursor-pointer transition-colors">
                      <span className="text-sm text-[#131b2e] flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-[#680005]">gavel</span> Include Tenders &amp; Bid Alerts
                      </span>
                      <input checked={digest.tenders} onChange={() => void save({ digest: { ...digest, tenders: !digest.tenders } }, digest.tenders ? "Tenders removed." : "Tenders added.")} className="w-4 h-4 accent-[#0f5132]" type="checkbox" />
                    </label>
                  </div>
                  <button
                    onClick={() => void save({}, "Saved — the bot will honour these settings.")}
                    disabled={busy}
                    className="w-full bg-[#0f5132] hover:bg-[#003820] disabled:opacity-60 text-white py-3 px-4 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-[0.99] flex items-center justify-center gap-2"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">check</span>
                    <span>Save &amp; Update Notification Preferences</span>
                  </button>
                  {notice && (
                    <div className="mt-2 p-2 rounded bg-[#f2f3ff] text-xs text-center text-[#0f5132]">{notice}</div>
                  )}
                </div>
                {/* Community link */}
                <div className="bg-[#f2f3ff] rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ffdcc3] flex items-center justify-center text-[#904d00]">
                      <span className="material-symbols-outlined text-[20px]">groups</span>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#131b2e]">Community Feed Stream</div>
                      <div className="text-xs text-[#404942]">Ethiopian professionals, one feed</div>
                    </div>
                  </div>
                  <a className="p-2 rounded hover:bg-[#e2e7ff] text-[#003820]" href={BOT_LINK} target="_blank">
                    <span className="material-symbols-outlined text-[20px]">arrow_outward</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
