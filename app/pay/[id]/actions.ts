"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { addReference, canBePaid } from "@/lib/payments/service";
import { loadPayment, savePayment } from "@/lib/payments/store";
import { initializeTransaction, paystackConfigured } from "@/lib/payments/paystack";

const attempts = new Map<string, number[]>();

export async function startPayment(form: FormData) {
  const id = String(form.get("id") ?? "");
  const email = String(form.get("email") ?? "").trim().slice(0, 160);
  const back = (error: string) => redirect(`/pay/${encodeURIComponent(id)}?error=${error}`);

  if (form.get("accept") !== "yes") back("accept");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) back("email");
  if (!paystackConfigured()) back("unavailable");

  // At most 10 checkout starts per link per hour.
  const now = Date.now();
  const recent = (attempts.get(id) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.length >= 10) back("busy");
  attempts.set(id, [...recent, now]);

  let record = await loadPayment(id);
  if (!record || !canBePaid(record)) back("closed");
  record = record!;
  if (email !== record.guestEmail) {
    record = { ...record, guestEmail: email };
    await savePayment(record);
  }

  const reference = `IKAD-${id.slice(0, 12)}-${now.toString(36)}`;
  record = await addReference(record, reference);

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "ikadhotels.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  let url: string;
  try {
    const tx = await initializeTransaction({
      email,
      amountNaira: record.total,
      reference,
      callbackUrl: `${proto}://${host}/pay/${id}`,
      metadata: {
        payment_id: id,
        hotel: record.hotelKey,
        room: record.roomType,
        check_in: record.checkIn,
        check_out: record.checkOut,
        cancel_action: `${proto}://${host}/pay/${id}`,
      },
    });
    url = tx.authorization_url;
  } catch (error) {
    console.error("[pay] initialize failed:", error);
    return back("gateway");
  }
  redirect(url);
}
