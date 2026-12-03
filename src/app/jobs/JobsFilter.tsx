"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

type Option = { value: string; count: number };

type Values = {
  q: string;
  location: string;
  category: string;
  source: string;
  type: string;
  sort: string;
  deadline: string;
};

const LOCATIONS = [
  { value: "addis ababa", label: "Addis Ababa" },
  { value: "hawassa", label: "Hawassa" },
  { value: "dire dawa", label: "Dire Dawa" },
  { value: "bahir dar", label: "Bahir Dar" },
  { value: "mekelle", label: "Mekelle" },
  { value: "adama", label: "Adama" },
  { value: "remote", label: "Remote / Telework" },
];

function toQuery(values: Record<string, string>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (!value || value === "all") continue;
    if (key === "sort" && value === "newest") continue;
    params.set(key, value);
  }
  const query = params.toString();
  return query ? `/jobs?${query}` : "/jobs";
}

export default function JobsFilter({
  sources,
  categories,
  values,
  total,
}: {
  sources: Option[];
  categories: Option[];
  values: Values;
  total: number;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const apply = () => {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const next: Record<string, string> = { sort: values.sort, deadline: values.deadline };
    for (const [key, raw] of data.entries()) next[key] = String(raw);
    startTransition(() => router.push(toQuery(next)));
  };

  const chip = (patch: Record<string, string>) => toQuery({ ...values, ...patch });
  const active = Boolean(values.q || values.location || values.category || values.source || values.type || values.deadline);

  return (
    <section className="bg-surface-container-lowest rounded-2xl shadow-md p-space-md sm:p-space-lg flex flex-col gap-space-md relative">
      <form
        ref={formRef}
        method="get"
        action="/jobs"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
        className={`flex flex-col lg:flex-row items-stretch gap-space-sm ${pending ? "opacity-60" : ""}`}
      >
        <div className="relative flex-1 flex items-center bg-surface-container-low rounded-xl px-space-md py-2 transition-all focus-within:bg-surface-container-lowest focus-within:shadow-md">
          <span className="material-symbols-outlined text-primary text-[22px] mr-space-sm">search</span>
          <input
            name="q"
            defaultValue={values.q}
            className="w-full bg-transparent border-0 outline-none text-on-surface placeholder:text-outline font-body-md text-body-md"
            placeholder="Search job title, tech stack, ministry, NGO or company..."
            type="search"
          />
        </div>
        <div className="flex items-center gap-space-xs flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:w-48 bg-surface-container-low rounded-xl px-space-sm py-2 flex items-center justify-between cursor-pointer">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">location_on</span>
            <select
              name="location"
              defaultValue={values.location || "all"}
              onChange={apply}
              className="w-full bg-transparent border-0 outline-none font-label-md text-label-md text-on-surface cursor-pointer pr-4 appearance-none"
            >
              <option value="all">All Ethiopia</option>
              {LOCATIONS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[16px] text-outline pointer-events-none absolute right-2">expand_more</span>
          </div>
          <div className="relative flex-1 sm:w-52 bg-surface-container-low rounded-xl px-space-sm py-2 flex items-center justify-between cursor-pointer">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">domain</span>
            <select
              name="category"
              defaultValue={values.category || "all"}
              onChange={apply}
              className="w-full bg-transparent border-0 outline-none font-label-md text-label-md text-on-surface cursor-pointer pr-4 appearance-none"
            >
              <option value="all">All Industry Sectors</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.value} ({c.count})</option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[16px] text-outline pointer-events-none absolute right-2">expand_more</span>
          </div>
          <div className="relative flex-1 sm:w-52 bg-surface-container-low rounded-xl px-space-sm py-2 flex items-center justify-between cursor-pointer">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">send</span>
            <select
              name="source"
              defaultValue={values.source || "all"}
              onChange={apply}
              className="w-full bg-transparent border-0 outline-none font-label-md text-label-md text-on-surface cursor-pointer pr-4 appearance-none"
            >
              <option value="all">All Sources</option>
              {sources.map((s) => (
                <option key={s.value} value={s.value}>{s.value} ({s.count})</option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[16px] text-outline pointer-events-none absolute right-2">expand_more</span>
          </div>
          <button
            type="submit"
            className="bg-primary text-on-primary px-space-md py-2.5 rounded-xl font-label-md text-label-md font-bold hover:bg-primary-container transition-all shadow-sm flex items-center justify-center gap-1 flex-shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span className="hidden md:inline">Filter</span>
          </button>
        </div>
      </form>

      <div className="flex items-center gap-space-xs flex-wrap pt-space-xs overflow-x-auto pb-1 scrollbar-none">
        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-bold mr-1">
          Popular:
        </span>
        <Link href={chip({ q: "Fresh Graduate" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.q === "Fresh Graduate" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          Fresh Graduate
        </Link>
        <Link href={chip({ q: "UN" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.q === "UN" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          UN / INGO
        </Link>
        <Link href={chip({ q: "Bole" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.q === "Bole" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          Bole Sub-City
        </Link>
        <Link href={chip({ source: values.source === "EthioSeraHub Submissions" ? "" : "EthioSeraHub Submissions" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.source === "EthioSeraHub Submissions" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          via EthioSeraHub Submissions
        </Link>
        <Link href={chip({ location: values.location === "remote" ? "" : "remote" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.location === "remote" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          Remote / Hybrid
        </Link>
        <Link href={chip({ deadline: values.deadline === "72" ? "" : "72" })} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm transition-colors shadow-xs ${values.deadline === "72" ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"}`}>
          Closing in &lt;72h
        </Link>
        {active && (
          <Link href="/jobs" className="inline-flex items-center gap-1 px-3 py-1 rounded-full font-label-sm text-label-sm bg-error-container text-on-error-container hover:opacity-90 transition-opacity shadow-xs">
            <span className="material-symbols-outlined text-[14px]">close</span>
            Clear filters
          </Link>
        )}
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant shadow-xs ml-auto">
          <span className="material-symbols-outlined text-[14px]">verified</span>
          <span>{total} matching / Zero-Fee Verified</span>
        </span>
      </div>
    </section>
  );
}
