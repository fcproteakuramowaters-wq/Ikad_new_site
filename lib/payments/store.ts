import { randomBytes } from "node:crypto";
import { get, list, put } from "@vercel/blob";
import type { HotelKey } from "@/lib/hotels";
import { storageConfigured } from "@/lib/assistant/store";

// Payment links, saved as private JSON files in the same Vercel Blob store as the chats.
// A record is created by reservations staff after they confirm a room. It moves pending → paid
// (or pending → cancelled). A paid record is never edited again: refunds or corrections are done
// in Paystack and the PMS, not by changing this history.

export type PaymentStatus = "pending" | "paid" | "cancelled";

export interface PaymentRecord {
  id: string;
  createdAt: string;
  createdBy: string;
  createdRole: "admin" | "staff";
  hotelKey: HotelKey;
  roomType: string;
  nightlyRate: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomTotal: number;
  fee: number;
  total: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  staffNote: string;
  status: PaymentStatus;
  /** Every Paystack reference created for this link (a guest may start checkout more than once). */
  references: string[];
  paidAt?: string;
  paidReference?: string;
  paidChannel?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancelReason?: string;
}

const PREFIX = "payments/";
const pathFor = (id: string) => `${PREFIX}${id}.json`;

export const isValidPaymentId = (id: unknown): id is string => typeof id === "string" && /^[A-Za-z0-9_-]{16,40}$/.test(id);
export const newPaymentId = () => randomBytes(15).toString("base64url");
export const paymentStorageReady = storageConfigured;

export async function savePayment(record: PaymentRecord) {
  await put(pathFor(record.id), JSON.stringify(record), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function loadPayment(id: string): Promise<PaymentRecord | null> {
  if (!storageConfigured() || !isValidPaymentId(id)) return null;
  try {
    const result = await get(pathFor(id), { access: "private", useCache: false });
    if (!result) return null;
    return JSON.parse(await new Response(result.stream).text()) as PaymentRecord;
  } catch (error) {
    console.error("[payments] Could not load payment:", error);
    return null;
  }
}

export async function listPayments(limit = 200): Promise<PaymentRecord[]> {
  if (!storageConfigured()) return [];
  const blobs: { pathname: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    blobs.push(...page.blobs.map((b) => ({ pathname: b.pathname, uploadedAt: new Date(b.uploadedAt) })));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const ids = blobs.map((b) => b.pathname.slice(PREFIX.length).replace(/\.json$/, ""));
  const records = await Promise.all(ids.map((id) => loadPayment(id)));
  return records
    .filter((r): r is PaymentRecord => r !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
