import { NextResponse } from "next/server";
import { botConfigured, sendMessage } from "@/lib/telegram/api";
import { listActive } from "@/lib/telegram/subscribers";
import { getAllJobs } from "@/lib/store";
import { countdownLabel, jobEmployer } from "@/data/jobs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Sends a test digest to every active subscriber. */
export async function POST() {
  if (!botConfigured()) {
    return NextResponse.json({ ok: false, reason: "not-configured" }, { status: 503 });
  }
  const subscribers = listActive();
  if (!subscribers.length) {
    // A handled state, not a transport error: answer 200 so the browser console
    // stays clean and the page can show its own guidance.
    return NextResponse.json({ ok: false, reason: "no-subscribers", sent: 0 });
  }

  const job = (await getAllJobs())[0];
  const lines = [
    "🧪 <b>Test notification</b>",
    "You are connected to the EthioSeraHub bot. New postings will arrive like this:",
    "",
    job
      ? `💼 <b>${escape(job.title)}</b>\n${escape(jobEmployer(job) || "Employer not stated")}${
          countdownLabel(job.deadline) ? ` · ${countdownLabel(job.deadline)} left` : ""
        }`
      : "No live listing to show right now.",
  ].join("\n");

  let sent = 0;
  let failed = 0;
  for (const sub of subscribers) {
    try {
      await sendMessage(sub.chatId, lines);
      sent++;
    } catch {
      failed++;
    }
  }
  return NextResponse.json({ ok: sent > 0, sent, failed });
}

function escape(s: string): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
