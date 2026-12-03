import fs from "node:fs";
import path from "node:path";

/**
 * The private "EthioSeraHub" review group. Its chat id is learned the first
 * time the bot receives a message from it (groups have no public username),
 * and can be pinned explicitly with TELEGRAM_GROUP_CHAT_ID for a fresh deploy.
 */
type GroupState = { chatId?: string; title?: string; updatedAt?: string };

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "telegram-group.json");

function readState(): GroupState {
  try {
    if (!fs.existsSync(FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as GroupState) : {};
  } catch {
    return {};
  }
}

/** Numeric id (e.g. "-1001234567890") or "@username"; "" when unknown. */
export function groupChatId(): string {
  const env = (process.env.TELEGRAM_GROUP_CHAT_ID || "").trim();
  if (env) return env;
  const stored = readState().chatId;
  return typeof stored === "string" ? stored.trim() : "";
}

export function groupChatTitle(): string {
  const stored = readState().title;
  return typeof stored === "string" ? stored : "";
}

/** Called whenever the bot sees a group/supergroup message, so posting to the
 * group works even after a restart. Best-effort: read-only hosts just skip. */
export function rememberGroupChat(chatId: string | number, title?: string): void {
  const id = String(chatId || "").trim();
  if (!id) return;
  const current = readState();
  if (current.chatId === id && (!title || current.title === title)) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const next: GroupState = {
      chatId: id,
      title: title || current.title,
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    /* read-only filesystem: env var is the fallback */
  }
}
