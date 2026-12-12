import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { buildSystemPrompt, POLICIES } from "@/lib/assistant/knowledge";
import { isValidChatId, saveChat } from "@/lib/assistant/store";
import { HOTELS, type HotelKey } from "@/lib/hotels";
import { VI_ROOMS, YABA_ROOMS, formatNaira } from "@/lib/rooms";
import { createTransporter, smtpUserFor } from "@/lib/mailer";
import { assistantModel } from "@/lib/assistant/model";

export const maxDuration = 30;

const MAX_USER_MESSAGES = 30; // per conversation
const MAX_MESSAGE_CHARS = 1000;
const HISTORY_SENT_TO_MODEL = 12; // most recent messages only, to stay inside the free token limits
const RATE_LIMIT = { requests: 40, windowMs: 10 * 60 * 1000 }; // per visitor IP, best effort

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT.requests;
}

const lagosToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }); // YYYY-MM-DD

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const textOf = (message: UIMessage) =>
  message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");

const bookingAlreadySent = (messages: UIMessage[]) =>
  messages.some((m) =>
    m.parts.some(
      (p) => p.type === "tool-submitBookingRequest" && "state" in p && p.state === "output-available"
    )
  );

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  let body: { id?: unknown; messages?: UIMessage[]; page?: unknown; startedAt?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const { id, messages } = body;
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : undefined;
  const startedAt =
    typeof body.startedAt === "string" && !Number.isNaN(Date.parse(body.startedAt)) ? body.startedAt : undefined;
  if (!isValidChatId(id) || !Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length > MAX_USER_MESSAGES) {
    return Response.json(
      { error: "This chat has reached its limit. Please contact reservations on WhatsApp for more help." },
      { status: 429 }
    );
  }
  if (textOf(userMessages[userMessages.length - 1] ?? messages[messages.length - 1]).length > MAX_MESSAGE_CHARS) {
    return Response.json({ error: `Please keep messages under ${MAX_MESSAGE_CHARS} characters.` }, { status: 400 });
  }

  const today = lagosToday();
  let bookingSent = bookingAlreadySent(messages);

  const tools = {
    submitBookingRequest: tool({
      description:
        "Send a booking request to the hotel's reservations team. Only call this after the guest has seen a summary with the total, the non-refundable and pay-at-hotel policy, and has clearly confirmed.",
      inputSchema: z.object({
        branch: z.enum(["victoria-island", "yaba"]),
        roomType: z.string().describe("Exact room type name, e.g. Studio, Deluxe"),
        checkIn: z.string().describe("YYYY-MM-DD"),
        checkOut: z.string().describe("YYYY-MM-DD"),
        guests: z.number().int().min(1).max(POLICIES.maxGuests),
        fullName: z.string().min(3).max(120),
        phone: z.string().min(7).max(30),
        email: z.string().max(160).optional(),
        notes: z.string().max(500).optional(),
      }),
      execute: async (input) => {
        if (bookingSent) {
          return { ok: false, reason: "A booking request was already sent in this chat. Ask the guest to contact reservations on WhatsApp for changes." };
        }
        const branch = input.branch as HotelKey;
        const hotel = HOTELS[branch];
        const room = (branch === "victoria-island" ? VI_ROOMS : YABA_ROOMS).find(
          (r) => r.type.toLowerCase() === input.roomType.trim().toLowerCase()
        );
        if (!room) return { ok: false, reason: `Unknown room type for ${hotel.shortName}.` };

        const inDate = new Date(`${input.checkIn}T12:00:00Z`);
        const outDate = new Date(`${input.checkOut}T12:00:00Z`);
        const nights = Math.round((outDate.getTime() - inDate.getTime()) / 86400000);
        if (Number.isNaN(nights) || input.checkIn < today) return { ok: false, reason: "Check-in date is invalid or in the past." };
        if (nights < 1 || nights > 60) return { ok: false, reason: "Check-out must be 1 to 60 nights after check-in." };
        if (input.phone.replace(/\D/g, "").length < 10) return { ok: false, reason: "Phone number looks incomplete." };

        const total = room.price * nights;
        const rows: Array<[string, string]> = [
          ["Hotel", hotel.name],
          ["Name", input.fullName],
          ["Phone / WhatsApp", input.phone],
          ["Email", input.email || "Not given"],
          ["Room", room.type],
          ["Check-in", `${input.checkIn} (from ${POLICIES.checkIn})`],
          ["Check-out", `${input.checkOut} (by ${POLICIES.checkOut})`],
          ["Nights", String(nights)],
          ["Guests", String(input.guests)],
          ["Rate", `${formatNaira(room.price)} per night`],
          ["Total", formatNaira(total)],
          ["Notes", input.notes || "None"],
        ];
        const waDigits = input.phone.replace(/\D/g, "").replace(/^0/, "234");
        const html = `
          <div style="font-family:Arial,sans-serif;color:#1a2332;max-width:620px">
            <h2 style="margin:0 0 4px">Booking request from the website chat</h2>
            <p style="margin:0 0 16px;color:#555">Not yet confirmed. Please check availability and contact the guest.</p>
            <table style="border-collapse:collapse;width:100%">${rows
              .map(
                ([l, v]) =>
                  `<tr><td style="padding:6px 10px;border:1px solid #eee;background:#faf7f2;width:150px"><strong>${escapeHtml(l)}</strong></td><td style="padding:6px 10px;border:1px solid #eee">${escapeHtml(v)}</td></tr>`
              )
              .join("")}</table>
            <p style="margin:20px 0"><a href="https://wa.me/${waDigits}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Chat with the guest on WhatsApp</a></p>
            <p style="color:#777;font-size:12px">The guest was told payment is made at the hotel and all payments are non-refundable. Chat ID: ${escapeHtml(id)}</p>
          </div>`;

        try {
          const transporter = createTransporter(branch);
          await transporter.sendMail({
            from: smtpUserFor(branch),
            to: hotel.email,
            cc: process.env.ADMIN_EMAIL,
            replyTo: input.email || undefined,
            subject: `Chat booking request - ${input.fullName} - ${room.type}, ${input.checkIn} (${nights} night${nights > 1 ? "s" : ""})`,
            html,
          });
        } catch (error) {
          console.error("[chat] Booking request email failed:", error);
          return { ok: false, reason: `Could not send. Ask the guest to WhatsApp ${hotel.phoneDisplay}.` };
        }

        bookingSent = true;
        return { ok: true, nights, total: formatNaira(total), whatsapp: hotel.phoneDisplay };
      },
    }),
  };

  const result = streamText({
    model: assistantModel(),
    maxRetries: 0, // a rate-limited model falls through to the next one instead of retrying
    system: buildSystemPrompt(today),
    messages: await convertToModelMessages(messages.slice(-HISTORY_SENT_TO_MODEL)),
    tools,
    stopWhen: isStepCount(4),
    maxOutputTokens: 700,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      sendReasoning: false,
      onEnd: async ({ messages: finalMessages }) => {
        await saveChat({ id, page, startedAt, bookingRequested: bookingAlreadySent(finalMessages), messages: finalMessages });
      },
      onError: (error) => {
        console.error("[chat] Stream error:", error);
        return "Sorry, something went wrong. Please try again or contact us on WhatsApp.";
      },
    }),
  });
}
