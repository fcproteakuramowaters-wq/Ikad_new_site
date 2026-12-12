import { HOTELS } from "@/lib/hotels";
import { POLICY_LINES } from "@/lib/policies";

export interface BookingData {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  roomType: string;
  nights: number;
  amount: number;
  total: number;
  hotelLocation: "victoria-island" | "yaba";
  adults?: number;
  children?: number;
  notes?: string;
}

// Everything a guest typed is escaped before it goes into an email.
export const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string
  );

const naira = (n: number) => `₦${Number(n).toLocaleString("en-NG")}`;
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });

const row = (label: string, value: string) =>
  `<tr><td style="padding:8px 12px;border:1px solid #eee;background:#faf7f2;width:170px"><strong>${escapeHtml(label)}</strong></td><td style="padding:8px 12px;border:1px solid #eee">${escapeHtml(value)}</td></tr>`;

const detailRows = (booking: BookingData) =>
  [
    row("Guest name", booking.name),
    row("Phone / WhatsApp", booking.phone),
    row("Email", booking.email || "Not given"),
    row("Check-in", longDate(booking.checkIn)),
    row("Check-out", longDate(booking.checkOut)),
    row("Nights", String(booking.nights)),
    row("Room", booking.roomType),
    ...(booking.adults ? [row("Guests", `${booking.adults} adult(s)${booking.children ? `, ${booking.children} child` : ""}`)] : []),
    row("Rate", `${naira(booking.amount)} per night`),
    row("Total", naira(booking.total)),
    ...(booking.notes ? [row("Notes", booking.notes)] : []),
  ].join("");

const shell = (title: string, subtitle: string, body: string) => `<!DOCTYPE html>
<html><body style="margin:0;background:#f4f1ea;font-family:Arial,sans-serif;color:#1a2332;line-height:1.6">
  <div style="max-width:620px;margin:0 auto;padding:20px">
    <div style="background:#1a2332;color:#fff;padding:22px;text-align:center;border-radius:8px 8px 0 0">
      <h1 style="margin:0;font-size:22px">${escapeHtml(title)}</h1>
      <p style="margin:6px 0 0;color:#d4af37">${escapeHtml(subtitle)}</p>
    </div>
    <div style="background:#fff;padding:22px;border:1px solid #e5e0d5;border-top:0;border-radius:0 0 8px 8px">${body}</div>
    <p style="text-align:center;font-size:12px;color:#777;margin:16px 0">© ${new Date().getFullYear()} Ikad Hotels · Victoria Island &amp; Yaba, Lagos · ikadhotels.com</p>
  </div>
</body></html>`;

// Email to the guest after they submit the booking form. It is a request, not a confirmation.
export function getGuestEmailTemplate(booking: BookingData): string {
  const hotel = HOTELS[booking.hotelLocation];
  const waLink = hotel.whatsapp;

  return shell(
    "Booking request received",
    hotel.name,
    `
    <p>Dear ${escapeHtml(booking.name)},</p>
    <p>Thank you for choosing <strong>${escapeHtml(hotel.name)}</strong>. We have received your booking request. <strong>It is not confirmed yet</strong>: our reservations team will check availability and contact you on WhatsApp or by phone to confirm.</p>
    <h2 style="font-size:18px;margin:22px 0 8px">Your request</h2>
    <table style="border-collapse:collapse;width:100%">${detailRows(booking)}</table>
    <h2 style="font-size:18px;margin:22px 0 8px">Good to know</h2>
    <ul style="padding-left:20px;margin:0">${POLICY_LINES.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
    <p style="margin:22px 0 8px"><strong>Questions?</strong> Contact ${escapeHtml(hotel.shortName)} reservations:</p>
    <p style="margin:0">Phone / WhatsApp: ${escapeHtml(hotel.phoneDisplay)}<br/>Email: ${escapeHtml(hotel.email)}<br/>Address: ${escapeHtml(hotel.address.display)}</p>
    <p style="margin:20px 0"><a href="${waLink}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Chat with us on WhatsApp</a></p>
    <p>We look forward to welcoming you.<br/><strong>Ikad Hotels Reservations</strong></p>`
  );
}

// Email to the hotel's reservations inbox.
export function getHotelEmailTemplate(booking: BookingData): string {
  const hotel = HOTELS[booking.hotelLocation];
  const waDigits = String(booking.phone ?? "").replace(/\D/g, "").replace(/^0/, "234");

  return shell(
    "New booking request (website)",
    hotel.name,
    `
    <p>A guest has requested a booking on the website. <strong>It is not confirmed.</strong> Please check availability and contact the guest.</p>
    <table style="border-collapse:collapse;width:100%">${detailRows(booking)}</table>
    <p style="margin:20px 0"><a href="https://wa.me/${waDigits}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Chat with the guest on WhatsApp</a></p>
    <p style="font-size:13px;color:#555">The guest was told: ${escapeHtml(POLICY_LINES.join(" "))}</p>
    <p style="font-size:12px;color:#888">Received ${escapeHtml(new Date().toLocaleString("en-GB", { timeZone: "Africa/Lagos" }))} (Lagos time)</p>`
  );
}
