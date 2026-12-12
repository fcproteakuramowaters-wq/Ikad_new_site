import { del, get, list, put } from "@vercel/blob";
import type { UIMessage } from "ai";

// Chats are saved as private files in the project's Vercel Blob store. Connecting the store in Vercel adds
// BLOB_STORE_ID (signed in automatically with Vercel OIDC); a BLOB_READ_WRITE_TOKEN also works.
// Private blobs have no public URL; they can only be read with the store token, i.e. by this server
// on the password-protected /admin/chats page, or by the account owner in the Vercel dashboard.

const PREFIX = "chats/";
export const RETENTION_DAYS = 90;

export interface ChatRecord {
  id: string;
  startedAt: string;
  updatedAt: string;
  page?: string;
  bookingRequested: boolean;
  messages: UIMessage[];
}

export const isValidChatId = (id: unknown): id is string => typeof id === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(id);

export const storageConfigured = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

const pathFor = (id: string) => `${PREFIX}${id}.json`;

export async function saveChat(record: Omit<ChatRecord, "startedAt" | "updatedAt"> & { startedAt?: string }) {
  if (!storageConfigured() || !isValidChatId(record.id)) return;
  const now = new Date().toISOString();
  const data: ChatRecord = { ...record, startedAt: record.startedAt ?? now, updatedAt: now };
  try {
    await put(pathFor(record.id), JSON.stringify(data), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } catch (error) {
    // Saving a transcript must never break the guest's chat.
    console.error("[assistant] Could not save chat:", error);
  }
}

export async function loadChat(id: string): Promise<ChatRecord | null> {
  if (!storageConfigured() || !isValidChatId(id)) return null;
  try {
    const result = await get(pathFor(id), { access: "private", useCache: false });
    if (!result) return null;
    const text = await new Response(result.stream).text();
    return JSON.parse(text) as ChatRecord;
  } catch (error) {
    console.error("[assistant] Could not load chat:", error);
    return null;
  }
}

export interface ChatSummary {
  id: string;
  pathname: string;
  uploadedAt: Date;
  size: number;
}

/** Lists saved chats, newest first, and deletes any older than the retention period. */
export async function listChats(): Promise<ChatSummary[]> {
  if (!storageConfigured()) return [];
  const all: ChatSummary[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const blob of page.blobs) {
      all.push({
        id: blob.pathname.slice(PREFIX.length).replace(/\.json$/, ""),
        pathname: blob.pathname,
        uploadedAt: new Date(blob.uploadedAt),
        size: blob.size,
      });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const expired = all.filter((c) => c.uploadedAt.getTime() < cutoff);
  if (expired.length > 0) {
    try {
      await del(expired.map((c) => c.pathname));
    } catch (error) {
      console.error("[assistant] Could not delete expired chats:", error);
    }
  }

  return all.filter((c) => c.uploadedAt.getTime() >= cutoff).sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
}
