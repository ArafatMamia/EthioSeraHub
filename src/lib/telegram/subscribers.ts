import fs from "node:fs";
import path from "node:path";

export type Subscriber = {
  chatId: number;
  username?: string;
  name?: string;
  joinedAt: string;
  active: boolean;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "subscribers.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function listSubscribers(): Subscriber[] {
  try {
    if (!fs.existsSync(FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as Subscriber[]) : [];
  } catch {
    return [];
  }
}

export function listActive(): Subscriber[] {
  return listSubscribers().filter((s) => s.active);
}

function save(subs: Subscriber[]) {
  ensureDir();
  fs.writeFileSync(FILE, JSON.stringify(subs, null, 2), "utf8");
}

/** /start: add the chat, or reactivate it if it had stopped notifications. */
export function upsertSubscriber(from: any, chatId: number): Subscriber {
  const subs = listSubscribers();
  const name = [from?.first_name, from?.last_name].filter(Boolean).join(" ") || undefined;
  const existing = subs.find((s) => s.chatId === chatId);
  if (existing) {
    existing.active = true;
    existing.username = from?.username || existing.username;
    existing.name = name || existing.name;
    save(subs);
    return existing;
  }
  const sub: Subscriber = {
    chatId,
    username: from?.username || undefined,
    name,
    joinedAt: new Date().toISOString(),
    active: true,
  };
  subs.push(sub);
  save(subs);
  return sub;
}

/** /stop: keep the record (history, dedupe) but stop sending. */
export function deactivateSubscriber(chatId: number): boolean {
  const subs = listSubscribers();
  const found = subs.find((s) => s.chatId === chatId);
  if (!found) return false;
  found.active = false;
  save(subs);
  return true;
}

export function subscriberCount(): number {
  return listActive().length;
}
