"use server";

import { revalidatePath } from "next/cache";
import { currentRole } from "@/lib/admin-auth";
import { cancelPaymentLink, createPaymentLink } from "@/lib/payments/service";
import { paymentStorageReady } from "@/lib/payments/store";

export interface CreateState {
  error?: string;
  created?: { id: string; guestName: string; guestPhone: string; total: number; hotelKey: string };
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "");

export async function createLinkAction(_prev: CreateState, form: FormData): Promise<CreateState> {
  const role = await currentRole();
  if (!role) return { error: "Your session has ended. Please sign in again." };
  if (!paymentStorageReady()) return { error: "Storage is not connected, so links can't be saved." };

  const result = await createPaymentLink({
    hotelKey: text(form, "hotelKey"),
    roomType: text(form, "roomType"),
    checkIn: text(form, "checkIn"),
    checkOut: text(form, "checkOut"),
    guestName: text(form, "guestName"),
    guestPhone: text(form, "guestPhone"),
    guestEmail: text(form, "guestEmail"),
    staffName: text(form, "staffName"),
    staffNote: text(form, "staffNote"),
    role,
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/payments");
  const r = result.record;
  return { created: { id: r.id, guestName: r.guestName, guestPhone: r.guestPhone, total: r.total, hotelKey: r.hotelKey } };
}

export async function cancelLinkAction(form: FormData) {
  if (!(await currentRole())) return;
  const result = await cancelPaymentLink(text(form, "id"), text(form, "by"), text(form, "reason"));
  if (!result.ok) console.warn("[payments] cancel refused:", result.error);
  revalidatePath("/admin/payments");
}
