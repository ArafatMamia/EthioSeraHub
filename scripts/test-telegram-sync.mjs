#!/usr/bin/env node
/**
 * Proves that the site follows the Telegram group: a new post appears, an edit
 * updates the listing, and a post that no longer exists is removed — without
 * deleting anything from the real group.
 *
 * How the deletion half works: the test injects a post through the webhook with
 * a message id that does not exist in Telegram (exactly what a deleted post
 * looks like). The aggregation run then probes the group and drops it.
 *
 * Usage (with the app running, e.g. `bun run dev -- -p 11002`):
 *   node scripts/test-telegram-sync.mjs [baseUrl]
 *
 * Local storage is a JSON file (`.data/hosted-kv.json`); the script cleans the
 * synthetic listing out of it at the start and at the end.
 */
import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] || process.env.BASE_URL || "http://127.0.0.1:11002").replace(/\/+$/, "");
const FAKE_CHAT = "-1009000000001";
// A message id Telegram will never have: the probe answers "not found".
const FAKE_MESSAGE_ID = 900000123;
const JOB_ID = `tg-hosted-${FAKE_CHAT}-${FAKE_MESSAGE_ID}`;
const KV_FILE = path.join(process.cwd(), ".data", "hosted-kv.json");
const INBOX_FILE = path.join(process.cwd(), ".data", "bot-inbox.json");

let failures = 0;
function check(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

async function api(pathname) {
  const res = await fetch(`${BASE}${pathname}`);
  if (!res.ok) throw new Error(`${pathname} -> ${res.status}`);
  return res.json();
}

async function post(pathname, body) {
  const res = await fetch(`${BASE}${pathname}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

async function jobById(id) {
  const { jobs } = await api("/api/jobs");
  return jobs.find((j) => j.id === id);
}

function cleanLocalState() {
  try {
    if (fs.existsSync(KV_FILE)) {
      const kv = JSON.parse(fs.readFileSync(KV_FILE, "utf8"));
      if (Array.isArray(kv.jobs)) {
        kv.jobs = kv.jobs.filter((j) => j.id !== JOB_ID);
        fs.writeFileSync(KV_FILE, JSON.stringify(kv, null, 2), "utf8");
      }
    }
  } catch {
    /* not local file storage */
  }
  try {
    if (fs.existsSync(INBOX_FILE)) {
      const inbox = JSON.parse(fs.readFileSync(INBOX_FILE, "utf8"));
      if (Array.isArray(inbox)) {
        fs.writeFileSync(
          INBOX_FILE,
          JSON.stringify(inbox.filter((p) => !(p.chat === FAKE_CHAT && p.messageId === FAKE_MESSAGE_ID)), null, 2),
          "utf8",
        );
      }
    }
  } catch {
    /* ignore */
  }
}

function groupUpdate(text, edited) {
  const message = {
    message_id: FAKE_MESSAGE_ID,
    date: 1900000000, // 2030: sorts first, so the existence probe reaches it early
    chat: { id: Number(FAKE_CHAT), title: "EthioSeraHub (test)", type: "supergroup" },
    from: { id: 111, is_bot: false, first_name: "Test" },
    text,
  };
  return edited
    ? { update_id: 910002, edited_message: message }
    : { update_id: 910001, message };
}

const BASE_TEXT = [
  "💼 Junior Accountant (sync test)",
  "🏢 Test Trading PLC",
  "📍 Addis Ababa",
  "Requirements: BA in Accounting, 1 year experience. Send your CV to hr@example.com.",
].join("\n");

console.log(`Testing Telegram → website sync against ${BASE}\n`);

try {
  await api("/api/jobs");
} catch (err) {
  console.error(`Cannot reach ${BASE}: ${err.message}`);
  console.error("Start the app first, e.g.:  bun run dev -- -p 11002");
  process.exit(1);
}

cleanLocalState();

// 1. A new group post becomes a listing.
const created = await post("/api/telegram/webhook", groupUpdate(BASE_TEXT, false));
check("new group post accepted", created.json.ok === true && created.json.stored === true, JSON.stringify(created.json));
let job = await jobById(JOB_ID);
check("new post appears in the job feed", Boolean(job), job ? job.title : "not found");

// 2. Editing the post updates the listing (no duplicate).
// Stay clear of "—": the parser treats a dash as a title separator.
const editedText = BASE_TEXT.replace("Junior Accountant (sync test)", "Junior Accountant (sync test edited)");
const edited = await post("/api/telegram/webhook", groupUpdate(editedText, true));
check("edited post accepted", edited.json.ok === true, JSON.stringify(edited.json));
job = await jobById(JOB_ID);
check("listing reflects the edit", Boolean(job) && /edited/i.test(job.title), job ? job.title : "not found");

const { jobs: allJobs } = await api("/api/jobs");
const copies = allJobs.filter((j) => j.id === JOB_ID).length;
check("edit did not duplicate the listing", copies === 1, `${copies} copy/copies`);

// 3. A post that is gone from Telegram is removed by the aggregation run.
const run = await post("/api/cron/aggregate?budget=15000", {});
check(
  "aggregation run completed",
  run.status === 200 && run.json.ok === true,
  `status=${run.status} removedDeleted=${run.json.removedDeleted} probed=${run.json.probed}`,
);
check("run probed deleted group posts", Number(run.json.probed) > 0, `probed=${run.json.probed}`);

job = await jobById(JOB_ID);
check("deleted post removed from the feed", !job, job ? "still present" : "gone");

cleanLocalState();
console.log(`\n${failures ? `${failures} check(s) failed` : "all checks passed"}`);
process.exit(failures ? 1 : 0);
