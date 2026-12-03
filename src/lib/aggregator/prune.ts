import type { Job } from "@/data/jobs";

export type MessageWindow = { min: number; max: number; ids: number[] };

/** Message id embedded in a Telegram-derived job id:
 * `<source>-tw-<id>` (scraped channel), `tg-jobs-submissions-<id>` (submitted),
 * or `tg-hosted-<chat>-<id>` (arrived through the webhook). */
export function jobMessageId(id: string): number | null {
  const m = /-tw-(\d+)$/.exec(id) || /^tg-jobs-submissions-(\d+)$/.exec(id) || /^tg-hosted-.+-(\d+)$/.exec(id);
  return m ? Number(m[1]) : null;
}

/**
 * Drops jobs whose Telegram message no longer exists.
 *
 * A fetch reports the message-id window it covered. A message inside that
 * window that is not in the fresh result was deleted in Telegram, so its job has
 * to disappear at once instead of lingering until its application deadline.
 * Jobs outside the window merely scrolled off and are left alone.
 */
export function pruneDeletedByWindow(
  jobs: Job[],
  windows: Map<string, { name: string; win: MessageWindow }>,
): { jobs: Job[]; removed: number } {
  if (!windows.size) return { jobs, removed: 0 };
  const entries = [...windows.entries()].map(([sourceId, value]) => ({
    sourceId,
    name: value.name,
    win: value.win,
    ids: new Set(value.win.ids),
  }));

  const out = jobs.filter((job) => {
    const mid = jobMessageId(job.id);
    if (mid == null) return true;
    for (const entry of entries) {
      if (job.source !== entry.name && !job.id.startsWith(`${entry.sourceId}-`)) continue;
      if (mid < entry.win.min || mid > entry.win.max) continue;
      if (entry.ids.has(mid)) continue;
      return false; // inside the window and gone from it: deleted
    }
    return true;
  });

  return { jobs: out, removed: jobs.length - out.length };
}
