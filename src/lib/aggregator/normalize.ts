import type { Job } from "@/data/jobs";
import type { RawJob, SourceConfig } from "./types";
import { sanitizeText } from "@/lib/sanitize";

/** Turns an adapter's raw record into the shape the site renders. Shared by the
 * in-process aggregator and the hosted cron pipeline so both produce identical
 * listings (and therefore identical dedupe keys). */
export function normalizeJob(rj: RawJob, src: SourceConfig): Job {
  return {
    id: rj.id || `${src.id}-${Date.now()}`,
    title: sanitizeText(rj.title || "Untitled"),
    organization: sanitizeText(rj.organization || ""),
    description: rj.description ? sanitizeText(rj.description) : undefined,
    category: rj.category || "Information Technology",
    location: rj.location || "",
    region: rj.region || "",
    employmentType: rj.employmentType || "Full-time",
    experience: rj.experience || "",
    education: rj.education || "",
    salary: rj.salary,
    deadline: rj.deadline || "",
    published: rj.published || new Date().toISOString().slice(0, 10),
    language: rj.language || "English",
    arrangement: rj.arrangement || "On-site",
    skills: rj.skills || [],
    responsibilities: rj.responsibilities || [],
    requirements: rj.requirements || [],
    applicationLink: rj.applicationLink || "",
    source: rj.source || src.name,
    verified: rj.verified ?? src.verified,
    trending: rj.trending,
  };
}
