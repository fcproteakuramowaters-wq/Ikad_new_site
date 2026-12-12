import { HOTELS, type HotelKey } from "@/lib/hotels";
import { VI_ROOMS, YABA_ROOMS, formatNaira } from "@/lib/rooms";
import { createTransporter, smtpUserFor } from "@/lib/mailer";
import { escapeHtml } from "@/lib/emailTemplates";
import { POLICIES } from "@/lib/policies";
import { withPaystackFee } from "./fees";
import { loadPayment, newPaymentId, savePayment, type PaymentRecord } from "./store";
import { verifyTransaction } from "./paystack";

// All payment rules live here; the admin page, guest page, callback and webhook only call these.

const lagosToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
const isoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export interface NewPaymentInput {
  hotelKey: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  staffName: string;
  staffNote: string;
  role: "admin" | "staff";
}

export async function createPaymentLink(input: NewPaymentInput): Promise<{ ok: true; record: PaymentRecord } | { ok: false; error: string }> {
  const hotelKey: HotelKey | null = input.hotelKey === "yaba" ? "yaba" : input.hotelKey === "victoria-island" ? "victoria-island" : null;
  const room = (hotelKey === "yaba" ? YABA_ROOMS : VI_ROOMS).find((r) => r.type === input.roomType);
  const nights = isoDate(input.checkIn) && isoDate(input.checkOut) ? Math.round((Date.parse(input.checkOut) - Date.parse(input.checkIn)) / 86400000) : 0;
  const email = input.guestEmail.trim();

  const errors: string[] = [];
  if (!hotelKey) errors.push("Choose the hotel.");
  if (!room) errors.push("Choose a room type for that hotel.");
  if (input.guestName.trim().length < 2) errors.push("Enter the guest's name.");
  if (input.guestPhone.replace(/\D/g, "").length < 10) errors.push("Enter the guest's phone number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("The guest email is not valid.");
  if (!isoDate(input.checkIn) || input.checkIn < lagosToday()) errors.push("Check-in must be today or later.");
  if (nights < 1 || nights > 60) errors.push("Check-out must be 1 to 60 nights after check-in.");
  if (input.staffName.trim().length < 2) errors.push("Enter your own name so we know who created the link.");
  if (errors.length || !hotelKey || !room) return { ok: false, error: errors.join(" ") };

  const roomTotal = room.price * nights;
  const { fee, total } = withPaystackFee(roomTotal);
  const record: PaymentRecord = {
    id: newPaymentId(),
    createdAt: new Date().toISOString(),
    createdBy: input.staffName.trim().slice(0, 60),
    createdRole: input.role,
    hotelKey,
    roomType: room.type,
    nightlyRate: room.price,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights,
    roomTotal,
    fee,
    total,
    guestName: input.guestName.trim().slice(0, 120),
    guestPhone: input.guestPhone.trim().slice(0, 30),
    guestEmail: email.slice(0, 160),
    staffNote: input.staffNote.trim().slice(0, 300),
    status: "pending",
    references: [],
  };
  await savePayment(record);
  return { ok: true, record };
}

export async function cancelPaymentLink(id: string, by: string, reason: string) {
  const record = await loadPayment(id);
  if (!record) return { ok: false as const, error: "Payment link not found." };
  if (record.status !== "pending") return { ok: false as const, error: `This link is already ${record.status}.` };
  if (by.trim().length < 2) return { ok: false as const, error: "Enter your name." };
  await savePayment({
    ...record,
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
    cancelledBy: by.trim().slice(0, 60),
    cancelReason: reason.trim().slice(0, 200),
  });
  return { ok: true as const };
}

/** A pending link can be paid until the guest's check-out date. */
export const canBePaid = (record: PaymentRecord) => record.status === "pending" && record.checkOut > lagosToday();

export async function addReference(record: PaymentRecord, reference: string) {
  const updated = { ...record, references: [...record.references, reference].slice(-20) };
  await savePayment(updated);
  return updated;
}

/**
 * Asks Paystack whether `reference` was paid and, if it was paid in full for this link, marks the
 * link paid and emails the hotel (and the guest, if we have their email). Safe to call more than
 * once: the callback page and the webhook both call it.
 */
export async function confirmPayment(paymentId: string, reference: string): Promise<{ status: "paid" | "pending" | "failed" | "mismatch" | "unknown" }> {
  const record = await loadPayment(paymentId);
  if (!record || !record.references.includes(reference)) return { status: "unknown" };
  if (record.status === "paid") return { status: "paid" };

  let tx;
  try {
    tx = await verifyTransaction(reference);
  } catch (error) {
    console.error("[payments] verify failed:", error);
    return { status: "pending" };
  }
  if (tx.status !== "success") return { status: tx.status === "abandoned" || tx.status === "ongoing" || tx.status === "pending" ? "pending" : "failed" };
  if (tx.currency !== "NGN" || tx.amount !== record.total * 100) {
    console.error(`[payments] Amount mismatch for ${paymentId}: got ${tx.amount} ${tx.currency}, expected ${record.total * 100} NGN`);
    await notifyHotel(record, `Payment amount mismatch for ${record.guestName}: Paystack reference ${reference} shows ${tx.currency} ${tx.amount / 100}, expected ₦${record.total}. Please check Paystack before confirming the room.`);
    return { status: "mismatch" };
  }

  // Re-read just before writing so a cancel or a parallel confirmation is not lost.
  const latest = (await loadPayment(paymentId)) ?? record;
  if (latest.status === "paid") return { status: "paid" };
  const paid: PaymentRecord = {
    ...latest,
    status: "paid",
    paidAt: tx.paid_at ?? new Date().toISOString(),
    paidReference: reference,
    paidChannel: tx.channel,
  };
  await savePayment(paid);
  if (latest.status === "cancelled") {
    await notifyHotel(paid, `A cancelled payment link was paid: ${paid.guestName}, reference ${reference}. Please contact the guest.`);
  }
  await sendPaidEmails(paid);
  return { status: "paid" };
}

const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 12px 6px 0;color:#666">${escapeHtml(label)}</td><td style="padding:6px 0;font-weight:600">${escapeHtml(value)}</td></tr>`;

function summaryTable(r: PaymentRecord) {
  const hotel = HOTELS[r.hotelKey];
  return `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
    ${row("Hotel", hotel.name)}
    ${row("Guest", r.guestName)}
    ${row("Phone", r.guestPhone)}
    ${row("Room", `${r.roomType}, ${formatNaira(r.nightlyRate)} per night`)}
    ${row("Dates", `${r.checkIn} to ${r.checkOut} (${r.nights} night${r.nights > 1 ? "s" : ""})`)}
    ${row("Room total", formatNaira(r.roomTotal))}
    ${row("Payment fee", formatNaira(r.fee))}
    ${row("Amount paid", formatNaira(r.total))}
    ${r.paidReference ? row("Paystack reference", r.paidReference) : ""}
  </table>`;
}

async function notifyHotel(r: PaymentRecord, message: string) {
  try {
    const hotel = HOTELS[r.hotelKey];
    await createTransporter(r.hotelKey).sendMail({
      from: smtpUserFor(r.hotelKey),
      to: process.env[r.hotelKey === "victoria-island" ? "VICTORIA_ISLAND_EMAIL" : "YABA_EMAIL"] || hotel.email,
      cc: process.env.ADMIN_EMAIL,
      subject: `Payment alert - ${r.guestName}`,
      html: `<p style="font-family:Arial,sans-serif">${escapeHtml(message)}</p>${summaryTable(r)}`,
    });
  } catch (error) {
    console.error("[payments] Hotel alert failed:", error);
  }
}

async function sendPaidEmails(r: PaymentRecord) {
  const hotel = HOTELS[r.hotelKey];
  const transporter = createTransporter(r.hotelKey);
  const from = smtpUserFor(r.hotelKey);
  try {
    await transporter.sendMail({
      from,
      to: process.env[r.hotelKey === "victoria-island" ? "VICTORIA_ISLAND_EMAIL" : "YABA_EMAIL"] || hotel.email,
      cc: process.env.ADMIN_EMAIL,
      subject: `PAID ${formatNaira(r.total)} - ${r.guestName} - ${r.roomType}, ${r.checkIn}`,
      html: `<p style="font-family:Arial,sans-serif">This stay has been paid in full online through Paystack. Please record the payment in the PMS against the reservation.</p>${summaryTable(r)}`,
    });
  } catch (error) {
    console.error("[payments] Hotel paid email failed:", error);
  }
  if (!r.guestEmail) return;
  try {
    await transporter.sendMail({
      from,
      to: r.guestEmail,
      replyTo: hotel.email,
      subject: `Payment received - Ikad Hotels ${hotel.shortName}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">
        <p>Dear ${escapeHtml(r.guestName)},</p>
        <p>Thank you. We have received your payment and your room is confirmed.</p>
        ${summaryTable(r)}
        <p>Check-in is from ${escapeHtml(POLICIES.checkIn)} and check-out is by ${escapeHtml(POLICIES.checkOut)}. ${escapeHtml(POLICIES.refunds)}</p>
        <p>${escapeHtml(hotel.name)}<br>${escapeHtml(hotel.address.display)}<br>${escapeHtml(hotel.phoneDisplay)}</p>
      </div>`,
    });
  } catch (error) {
    console.error("[payments] Guest receipt failed:", error);
  }
}
