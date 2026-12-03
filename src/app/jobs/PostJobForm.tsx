"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Fields = {
  title: string;
  employer: string;
  location: string;
  applyLink: string;
  description: string;
};

const EMPTY: Fields = { title: "", employer: "", location: "", applyLink: "", description: "" };

const inputClass =
  "w-full rounded-lg bg-surface-container-low px-3 py-2 font-body-sm text-body-sm text-on-surface placeholder:text-outline outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/30 transition-all";

export default function PostJobForm({ connected }: { connected: boolean }) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const update =
    (key: keyof Fields) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/submit-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Submission failed.");
      setFields(EMPTY);
      setStatus("done");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Submission failed.");
      setStatus("error");
    }
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col gap-space-sm">
      <div className="flex items-center justify-between">
        <span className="font-headline-sm text-[15px] font-bold text-on-surface flex items-center gap-1">
          <span className="material-symbols-outlined text-[18px] text-primary">post_add</span>
          Post a Job
        </span>
        <span className="text-[10px] bg-primary-fixed text-on-primary-fixed-variant px-1.5 py-0.5 rounded-full font-semibold">Free</span>
      </div>

      {status === "done" ? (
        <div className="flex flex-col gap-2">
          <p className="font-body-sm text-[12px] text-on-surface-variant leading-tight">
            Posted! Your vacancy was sent to the EthioSeraHub Telegram group and added to the jobs feed.
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="inline-flex items-center justify-center gap-1 bg-surface-container-low text-on-surface hover:bg-surface-container px-3 py-2 rounded-lg font-label-sm text-label-sm font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Post another
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <p className="font-body-sm text-[12px] text-outline leading-tight">
            Share a vacancy — it goes to our Telegram review group and appears on the site.
          </p>
          <input className={inputClass} value={fields.title} onChange={update("title")} placeholder="Job title *" required maxLength={140} />
          <input className={inputClass} value={fields.employer} onChange={update("employer")} placeholder="Company / employer" maxLength={120} />
          <input className={inputClass} value={fields.location} onChange={update("location")} placeholder="Location" maxLength={120} />
          <textarea
            className={`${inputClass} min-h-[72px] resize-y`}
            value={fields.description}
            onChange={update("description")}
            placeholder="Short description *"
            required
            maxLength={3500}
          />
          <input className={inputClass} type="url" value={fields.applyLink} onChange={update("applyLink")} placeholder="Apply link (https://...)" maxLength={500} />

          {!connected && (
            <p className="font-body-sm text-[11px] text-secondary leading-tight">
              Telegram group not connected yet — an admin must add the bot to the group first.
            </p>
          )}
          {status === "error" && (
            <p className="font-body-sm text-[11px] text-error leading-tight">{error}</p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-3 py-2 rounded-lg font-label-md text-label-md font-bold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]">send</span>
            {status === "sending" ? "Posting..." : "Post job"}
          </button>
        </form>
      )}
    </div>
  );
}
