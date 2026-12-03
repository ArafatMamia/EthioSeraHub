"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function SortSelect({
  value,
  params,
}: {
  value: string;
  params: Record<string, string>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: string) => {
    const search = new URLSearchParams();
    for (const [key, raw] of Object.entries({ ...params, sort: next })) {
      if (!raw || raw === "all") continue;
      if (key === "sort" && raw === "newest") continue;
      search.set(key, raw);
    }
    const query = search.toString();
    startTransition(() => router.push(query ? `/jobs?${query}` : "/jobs"));
  };

  return (
    <select
      value={value}
      disabled={pending}
      onChange={(e) => change(e.target.value)}
      className="bg-surface-container-low text-on-surface font-label-md text-label-md px-2.5 py-1 rounded-lg border-0 outline-none cursor-pointer"
    >
      <option value="newest">Newest Ingested (Live)</option>
      <option value="deadline">Closing Soonest</option>
      <option value="salary">Highest Compensation</option>
    </select>
  );
}
