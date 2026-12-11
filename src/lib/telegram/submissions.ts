import { tgApi, botConfigured } from "./api";
import { appendPosts } from "./inbox";
import { groupChatId } from "./group";
import { getJobs, getJobsRaw, saveJobs, sanitizeText } from "@/lib/store";
import { getAllJobsRaw } from "@/lib/store";
import { appendHostedJobs } from "@/lib/hosted-store";
import { normalizeDescription, detectLanguage } from "@/lib/text";
import type { Job } from "@/data/jobs";

export type SubmissionInput = {
  title?: string;
  employer?: string;
  location?: string;
  category?: string;
  employmentType?: string;
  salary?: string;
  deadline?: string;
  description?: string;
  applyLink?: string;
  contact?: string;
  submitterEmail?: string;
};

export class SubmissionError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "SubmissionError";
    this.status = status;
  }
}

const SUBMISSIONS_SOURCE = "EthioSeraHub Submissions";

function text(value: unknown, max: number): string {
  return sanitizeText(String(value ?? "")).trim().slice(0, max);
}

function clean(raw: SubmissionInput): Required<SubmissionInput> {
  return {
    title: text(raw.title, 140),
    employer: text(raw.employer, 120),
    location: text(raw.location, 120),
    category: text(raw.category, 80),
    employmentType: text(raw.employmentType, 60),
    salary: text(raw.salary, 80),
    deadline: text(raw.deadline, 20),
    description: text(raw.description, 3500),
    applyLink: text(raw.applyLink, 500),
    contact: text(raw.contact, 200),
    submitterEmail: text(raw.submitterEmail, 200),
  };
}

/** Plain text so Telegram does not need HTML escaping and the stored post can be
 * re-parsed by the aggregator with the same labels it understands. */
export function buildSubmissionMessage(input: Required<SubmissionInput>): string {
  const lines: string[] = [];
  lines.push(`Job Title: ${input.title}`, "");
  if (input.employmentType) lines.push(`Job Type: ${input.employmentType}`, "");
  if (input.location) lines.push(`Work Location: ${input.location}`, "");
  lines.push(`Applicants Needed: Not specified`, "");
  lines.push(`Salary/Compensation: ${input.salary || "Not specified"}`, "");
  if (input.deadline) lines.push(`Deadline: ${input.deadline}`, "");
  lines.push("Description:", input.description);
  if (input.contact) lines.push(`Contact: ${input.contact}`);
  lines.push("", "__________________", "");
  if (input.employer) lines.push(input.employer);
  lines.push("Verified Company ✅");
  lines.push("", "__________________", "");
  return lines.join("\n");
}

function arrangementFor(employmentType: string): string {
  if (/remote/i.test(employmentType)) return "Remote";
  if (/hybrid/i.test(employmentType)) return "Hybrid";
  return "On-site";
}

/**
 * Posts a job to the private EthioSeraHub Telegram group, stores the exact post
 * in the bot inbox for the aggregator, and saves a structured listing so the
 * website shows it right away (before the next full aggregation run).
 */
export async function submitJob(raw: SubmissionInput): Promise<{ messageId: number; chatId: string }> {
  const input = clean(raw);
  if (!input.title) throw new SubmissionError("Job title is required.", 400);
  if (!input.description) throw new SubmissionError("Job description is required.", 400);
  // Duplicate detection: reject near-identical title+employer submissions.
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const existing = await getAllJobsRaw();
  const dup = existing.find(
    (j) => norm(j.title) === norm(input.title) && norm(j.organization) === norm(input.employer),
  );
  if (dup) throw new SubmissionError("A very similar job has already been submitted.", 409);
  if (input.applyLink && !/^https?:\/\//i.test(input.applyLink)) {
    throw new SubmissionError("Apply link must start with http:// or https://", 400);
  }
  if (!botConfigured()) {
    throw new SubmissionError(
      "The Telegram bot is not configured on this server: TELEGRAM_BOT_TOKEN is missing from the host's environment variables.",
      503,
    );
  }
  const chatId = groupChatId();
  if (!chatId) {
    throw new SubmissionError(
      "The EthioSeraHub Telegram group is not connected yet. Add the bot to the group (as admin), post once there, or set TELEGRAM_GROUP_CHAT_ID.",
      503,
    );
  }

  const message = buildSubmissionMessage(input);
  let sent: { message_id?: number };
  try {
    sent = await tgApi<{ message_id?: number }>("sendMessage", {
      chat_id: chatId,
      text: message.slice(0, 4096),
      link_preview_options: { is_disabled: true },
    });
  } catch (e: any) {
    throw new SubmissionError(`Could not post to Telegram: ${e?.message || "unknown error"}`, 502);
  }

  const messageId = Number(sent?.message_id) || Date.now();
  const jobUrl = `https://ethiosera.hulumhub.com.et/jobs/tg-jobs-submissions-${messageId}`;
  const finalMessage = `${message}\n\nFrom: ${jobUrl}`;
  try {
    await tgApi("editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text: finalMessage.slice(0, 4096),
      link_preview_options: { is_disabled: true },
    });
  } catch {
    /* best effort */
  }
  appendPosts([
    {
      chat: String(chatId),
      messageId,
      date: Math.floor(Date.now() / 1000),
      text: finalMessage,
    },
  ]);

  const job: Job = {
    id: `tg-jobs-submissions-${messageId}`,
    title: input.title,
    organization: input.employer,
    description: normalizeDescription(input.description),
    category: input.category || "Administration and HR",
    location: input.location || "Ethiopia",
    region: "",
    employmentType: input.employmentType || "Full-time",
    experience: "",
    education: "",
    salary: input.salary || undefined,
    deadline: input.deadline || "",
    published: new Date().toISOString().slice(0, 10),
    language: detectLanguage(message),
    arrangement: arrangementFor(input.employmentType),
    skills: [],
    responsibilities: [],
    requirements: [],
    applicationLink: input.applyLink,
    source: SUBMISSIONS_SOURCE,
    verified: true,
    listingOrigin: "submitted",
    employerVerified: false,
    moderationStatus: "pending",
  };

  try {
    const existing = getJobs();
    if (!existing.some((j) => j.id === job.id)) saveJobs([job, ...existing]);
  } catch {
    /* read-only host: the aggregator still picks the post up from the inbox */
  }

  // Hosted (Netlify) has no writable disk: keep the listing in Blobs so the
  // submission shows on the site without waiting for a redeploy.
  await appendHostedJobs([job]);

  return { messageId, chatId };
}

/**
 * Whether a message the bot posted to the group still exists. Telegram does not
 * send deletion updates, so a missing post is detected by editing it: a deleted
 * message answers "message to edit not found". Any other error (too old, not
 * editable, network) means "unknown" and the job is kept.
 */
export async function submissionExists(messageId: number): Promise<boolean> {
  const chatId = groupChatId();
  if (!chatId || !botConfigured() || !messageId) return true;
  try {
    await tgApi("editMessageReplyMarkup", { chat_id: chatId, message_id: messageId });
    return true;
  } catch (e: any) {
    const message = String(e?.message || "");
    return !/not found/i.test(message);
  }
}
