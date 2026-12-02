import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { botToken, tgApi } from "./api";

const MAX_BYTES = 12 * 1024 * 1024;

export function mediaDir(): string {
  return path.join(process.cwd(), ".data", "media");
}

/**
 * Downloads a channel photo through the Bot API and returns a stable public
 * path (`/api/media/<name>`). The Bot API's own file URL embeds the bot token,
 * so it must never be stored or rendered; the bytes are served from our origin.
 */
export async function cacheTelegramPhoto(fileId: string): Promise<string | undefined> {
  const token = botToken();
  if (!token || !fileId) return undefined;
  try {
    const info = await tgApi<{ file_path?: string; file_size?: number }>("getFile", { file_id: fileId });
    const filePath = info?.file_path || "";
    if (!filePath) return undefined;
    if (info?.file_size && info.file_size > MAX_BYTES) return undefined;

    const ext = (filePath.match(/\.([a-z0-9]{2,5})$/i)?.[1] || "jpg").toLowerCase();
    const name = `${createHash("sha1").update(fileId).digest("hex").slice(0, 20)}.${ext}`;
    const dir = mediaDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const dest = path.join(dir, name);

    if (!fs.existsSync(dest)) {
      const res = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`, { cache: "no-store" });
      if (!res.ok) return undefined;
      const buf = Buffer.from(await res.arrayBuffer());
      if (!buf.length || buf.length > MAX_BYTES) return undefined;
      fs.writeFileSync(dest, buf);
    }
    return `/api/media/${name}`;
  } catch {
    return undefined;
  }
}
