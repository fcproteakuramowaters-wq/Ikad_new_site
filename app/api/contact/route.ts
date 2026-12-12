import { NextRequest, NextResponse } from "next/server";
import { createTransporter, smtpUserFor } from "@/lib/mailer";
import { HOTELS, type HotelKey } from "@/lib/hotels";

// Messages from the contact page. They go to the chosen hotel's reservations inbox
// (Victoria Island if the guest is not sure), copied to ADMIN_EMAIL if set.

const SUBJECTS: Record<string, string> = {
  booking: "Booking enquiry",
  event: "Event booking",
  feedback: "Feedback",
  complaint: "Complaint",
  other: "Other",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Your message could not be read. Please try again." }, { status: 400 });
  }

  // Hidden field that people never see; bots fill it in.
  if (clean(body.website, 200)) return NextResponse.json({ success: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 30);
  const subjectKey = clean(body.subject, 20);
  const message = clean(body.message, 3000);
  const hotelKey: HotelKey = body.hotel === "yaba" ? "yaba" : "victoria-island";
  const hotelLabel = body.hotel === "yaba" ? "Yaba" : body.hotel === "victoria-island" ? "Victoria Island" : "Not sure";

  const errors: string[] = [];
  if (name.length < 2) errors.push("Enter your name.");
  if (phone.replace(/\D/g, "").length < 10) errors.push("Enter a phone or WhatsApp number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email address or leave it empty.");
  if (!SUBJECTS[subjectKey]) errors.push("Choose a subject.");
  if (message.length < 5) errors.push("Write your message.");
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const hotel = HOTELS[hotelKey];
  const waDigits = phone.replace(/\D/g, "").replace(/^0/, "234");
  const rows: Array<[string, string]> = [
    ["Hotel", hotelLabel],
    ["Subject", SUBJECTS[subjectKey]],
    ["Name", name],
    ["Phone / WhatsApp", phone],
    ["Email", email || "Not given"],
  ];

  const html = `
    <div style="font-family:Arial,sans-serif;color:#1a2332;max-width:620px">
      <h2 style="margin:0 0 12px">Message from the website contact form</h2>
      <table style="border-collapse:collapse;width:100%">${rows
        .map(
          ([l, v]) =>
            `<tr><td style="padding:6px 10px;border:1px solid #eee;background:#faf7f2;width:150px"><strong>${escapeHtml(l)}</strong></td><td style="padding:6px 10px;border:1px solid #eee">${escapeHtml(v)}</td></tr>`
        )
        .join("")}</table>
      <p style="margin:16px 0 4px"><strong>Message</strong></p>
      <p style="margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>
      <p style="margin:20px 0"><a href="https://wa.me/${waDigits}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Reply on WhatsApp</a></p>
    </div>`;

  try {
    const transporter = createTransporter(hotelKey);
    await transporter.sendMail({
      from: smtpUserFor(hotelKey),
      to: hotel.email,
      cc: process.env.ADMIN_EMAIL,
      replyTo: email || undefined,
      subject: `${SUBJECTS[subjectKey]} from ${name} (website, ${hotelLabel})`,
      html,
    });
  } catch (error) {
    console.error("[contact] Could not send message:", error);
    return NextResponse.json(
      { error: `We couldn't send your message just now. Please WhatsApp us on ${hotel.phoneDisplay}.` },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
