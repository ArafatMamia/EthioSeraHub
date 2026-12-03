import type { Job } from "@/data/jobs";

/**
 * Netlify Functions have a read-only filesystem, so the `.data/` store cannot
 * hold submissions or Telegram posts there. Netlify Blobs is the platform's
 * durable key/value store and needs no extra credentials, so the hosted
 * deployment keeps its live additions there and merges them on read.
 *
 * Off Netlify this module is inert: getJobs()/getAllJobs() return the file
 * store exactly as before.
 */

const STORE_NAME = "ethioserahub";
const JOBS_KEY = "telegram-jobs";
const MAX_JOBS = 500;

export function hostedStorage(): boolean {
  return Boolean(
    process.env.SITE_ID || process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT,
  );
}

async function blobStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export async function readHostedJobs(): Promise<Job[]> {
  if (!hostedStorage()) return [];
  try {
    const store = await blobStore();
    const data: unknown = await store.get(JOBS_KEY, { type: "json" });
    return Array.isArray(data) ? (data as Job[]) : [];
  } catch (err) {
    console.warn(`[hosted] could not read jobs: ${(err as Error).message}`);
    return [];
  }
}

export async function appendHostedJobs(jobs: Job[]): Promise<void> {
  if (!hostedStorage() || jobs.length === 0) return;
  try {
    const store = await blobStore();
    const existing = await readHostedJobs();
    const ids = new Set(existing.map((j) => j.id));
    const fresh = jobs.filter((job) => job && job.id && !ids.has(job.id));
    if (!fresh.length) return;
    await store.setJSON(JOBS_KEY, [...fresh, ...existing].slice(0, MAX_JOBS));
    console.log(`[hosted] stored ${fresh.length} job(s), ${existing.length + fresh.length} total`);
  } catch (err) {
    console.warn(`[hosted] could not store jobs: ${(err as Error).message}`);
  }
}
