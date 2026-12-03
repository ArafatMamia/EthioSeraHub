"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { JOB_CATEGORIES } from "@/data/jobs";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote", "Hybrid"];

type FormState = {
  title: string;
  employer: string;
  location: string;
  category: string;
  employmentType: string;
  salary: string;
  deadline: string;
  description: string;
  applyLink: string;
  contact: string;
};

const INITIAL: FormState = {
  title: "",
  employer: "",
  location: "",
  category: JOB_CATEGORIES[0],
  employmentType: "Full-time",
  salary: "",
  deadline: "",
  description: "",
  applyLink: "",
  contact: "",
};

const inputClass =
  "w-full rounded-xl bg-surface-container-low px-space-sm py-2.5 font-body-md text-body-md text-on-surface placeholder:text-outline outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/30 transition-all";
const labelClass = "block font-label-sm text-label-sm font-semibold text-on-surface-variant mb-1.5";

export default function PostJobModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const update =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/submit-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Submission failed.");
      setForm(INITIAL);
      setStatus("ok");
    } catch (err: any) {
      setError(err?.message || "Submission failed.");
      setStatus("error");
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-job-title"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-surface-container-lowest rounded-2xl shadow-2xl my-8">
        <div className="flex items-start justify-between gap-4 px-space-md sm:px-space-lg pt-space-md sm:pt-space-lg">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary-container mb-2 font-label-sm text-[11px]">
              <span className="material-symbols-outlined text-[14px]">post_add</span>
              COMMUNITY SUBMISSIONS
            </div>
            <h2 id="post-job-title" className="font-headline-md text-headline-md font-bold text-on-surface">
              Post a job or opportunity
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Your post goes to the EthioSeraHub Telegram group and appears on the site.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 -mr-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <div className="px-space-md sm:px-space-lg pb-space-md sm:pb-space-lg pt-space-md">
          {status === "ok" ? (
            <div className="text-center py-space-md">
              <div className="mx-auto w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[30px]">check_circle</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm font-bold">Submission received</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-md mx-auto">
                Your job was sent to the EthioSeraHub review queue and the Telegram group. It will appear publicly after moderator approval. Thank you for sharing it.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                <Link
                  href="/jobs"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-primary-container px-space-md py-2.5 rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">work</span>
                  Browse jobs
                </Link>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="inline-flex items-center gap-2 bg-surface-container-low text-on-surface hover:bg-surface-container px-space-md py-2.5 rounded-xl font-label-md text-label-md font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  Post another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-space-md">
              <div>
                <label className={labelClass} htmlFor="modal-title">Job title <span className="text-error">*</span></label>
                <input id="modal-title" className={inputClass} value={form.title} onChange={update("title")} placeholder="e.g. Senior Software Engineer" required maxLength={140} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className={labelClass} htmlFor="modal-employer">Company / employer</label>
                  <input id="modal-employer" className={inputClass} value={form.employer} onChange={update("employer")} placeholder="e.g. Ethio Telecom" maxLength={120} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="modal-location">Location</label>
                  <input id="modal-location" className={inputClass} value={form.location} onChange={update("location")} placeholder="e.g. Addis Ababa" maxLength={120} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className={labelClass} htmlFor="modal-category">Category</label>
                  <select id="modal-category" className={inputClass} value={form.category} onChange={update("category")}>
                    {JOB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="modal-type">Employment type</label>
                  <select id="modal-type" className={inputClass} value={form.employmentType} onChange={update("employmentType")}>
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className={labelClass} htmlFor="modal-salary">Salary (optional)</label>
                  <input id="modal-salary" className={inputClass} value={form.salary} onChange={update("salary")} placeholder="e.g. 45,000 ETB / month" maxLength={80} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="modal-deadline">Application deadline</label>
                  <input id="modal-deadline" type="date" className={inputClass} value={form.deadline} onChange={update("deadline")} />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="modal-description">Description <span className="text-error">*</span></label>
                <textarea
                  id="modal-description"
                  className={`${inputClass} min-h-[140px] resize-y`}
                  value={form.description}
                  onChange={update("description")}
                  placeholder="Describe the role, requirements, qualifications and how to apply."
                  required
                  maxLength={3500}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className={labelClass} htmlFor="modal-link">Apply link</label>
                  <input id="modal-link" type="url" className={inputClass} value={form.applyLink} onChange={update("applyLink")} placeholder="https://..." maxLength={500} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="modal-contact">Contact (email / Telegram)</label>
                  <input id="modal-contact" className={inputClass} value={form.contact} onChange={update("contact")} placeholder="e.g. hr@company.com" maxLength={200} />
                </div>
              </div>

              {status === "error" && (
                <div className="flex items-start gap-3 rounded-xl bg-error-container/40 border border-error/30 px-space-sm py-2.5">
                  <span className="material-symbols-outlined text-error text-[18px] mt-0.5">error</span>
                  <p className="font-body-sm text-body-sm text-on-surface">{error}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm pt-space-xs">
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  By submitting, you confirm the information is accurate and public.
                </p>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container px-space-lg py-2.5 rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  {status === "sending" ? "Posting..." : "Post job"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
