"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";
import { HOTEL_LIST } from "@/lib/hotels";
import { POLICIES } from "@/lib/policies";

const EMPTY = { name: "", email: "", phone: "", hotel: "", subject: "", message: "", website: "" };

const input =
  "mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";
const labelText = "block text-sm font-medium text-gray-800";

const FAQS = [
  {
    q: "What are your check-in and check-out times?",
    a: `Check-in is from ${POLICIES.checkIn} and check-out is by ${POLICIES.checkOut}. ${POLICIES.earlyCheckIn} ${POLICIES.lateCheckOut}`,
  },
  { q: "How do I pay?", a: `${POLICIES.payment} Our reservations team will tell you the payment options when they confirm your booking. ${POLICIES.refunds}` },
  { q: "What is your cancellation policy?", a: `${POLICIES.refunds} If your plans change, contact reservations as early as possible and we will do our best to help.` },
  { q: "Can I change my booking?", a: "Contact our reservations team by phone or WhatsApp as early as possible. Changes to dates or room types depend on availability." },
  { q: "How many guests can stay in a room?", a: `A maximum of ${POLICIES.maxGuests} guests per room. For larger groups, please book more than one room.` },
  { q: "Do you offer group or long-stay rates?", a: "For group bookings and long stays, contact our reservations team by phone or WhatsApp for a quote." },
  { q: "Do you offer airport pickup?", a: POLICIES.shuttle },
];

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setResult({ ok: false, text: data.error || "Something went wrong. Please try again or WhatsApp us." });
        return;
      }
      setResult({ ok: true, text: "Thank you, your message has been sent. Our reservations team will reply by phone, WhatsApp or email." });
      setForm(EMPTY);
    } catch {
      setResult({
        ok: false,
        text: "We couldn't reach the server. Check your connection, or WhatsApp us on +234 916 373 8458 (VI) or +234 814 731 8331 (Yaba).",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-14 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Contact</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
            We&apos;re here to help
          </h1>
          <p className="mt-3 max-w-2xl text-white/80">
            {POLICIES.frontDesk} The fastest way to reach us is WhatsApp; you can also call or send a message below.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          {HOTEL_LIST.map((hotel) => (
            <article key={hotel.key} className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
                {hotel.name}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-gray-700">
                <li className="flex gap-3">
                  <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                  <span>
                    {hotel.address.display}
                    {hotel.key === "yaba" && <span className="block text-xs text-gray-500">Formerly Coolio Hotel</span>}
                    <a href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" className="block font-medium text-navy underline">
                      Get directions
                    </a>
                  </span>
                </li>
                <li className="flex gap-3">
                  <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                  <a href={`tel:${hotel.phone}`} className="font-medium text-navy hover:underline">
                    {hotel.phoneDisplay}
                  </a>
                </li>
                <li className="flex gap-3">
                  <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                  <a href={`mailto:${hotel.email}`} className="break-all font-medium text-navy hover:underline">
                    {hotel.email}
                  </a>
                </li>
              </ul>
              <a
                href={hotel.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp {hotel.shortName}
              </a>
            </article>
          ))}
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
            Send us a message
          </h2>
          <p className="mt-1 text-sm text-gray-600">We reply by phone, WhatsApp or email. Fields marked * are required.</p>

          <form onSubmit={submit} className="relative mt-6 space-y-4">
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update} />
              </label>
            </div>

            <label className={labelText}>
              Full name *
              <input name="name" required autoComplete="name" value={form.name} onChange={update} className={input} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelText}>
                WhatsApp / phone *
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="0803 123 4567"
                  value={form.phone}
                  onChange={update}
                  className={input}
                />
              </label>
              <label className={labelText}>
                Email <span className="font-normal text-gray-500">(optional)</span>
                <input name="email" type="email" autoComplete="email" value={form.email} onChange={update} className={input} />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelText}>
                Which hotel? *
                <select name="hotel" required value={form.hotel} onChange={update} className={input}>
                  <option value="">Choose a hotel</option>
                  <option value="victoria-island">Victoria Island</option>
                  <option value="yaba">Yaba</option>
                  <option value="not-sure">Not sure yet</option>
                </select>
              </label>
              <label className={labelText}>
                Subject *
                <select name="subject" required value={form.subject} onChange={update} className={input}>
                  <option value="">Choose a subject</option>
                  <option value="booking">Booking enquiry</option>
                  <option value="event">Event booking</option>
                  <option value="feedback">Feedback</option>
                  <option value="complaint">Complaint</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
            <label className={labelText}>
              Message *
              <textarea name="message" required rows={5} maxLength={3000} value={form.message} onChange={update} className={input} />
            </label>

            {result && (
              <p
                role={result.ok ? "status" : "alert"}
                className={`rounded-lg p-4 text-sm ${result.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-red-800"}`}
              >
                {result.text}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-full bg-navy py-3.5 font-semibold text-white transition-colors hover:bg-gold hover:text-navy disabled:opacity-60"
            >
              {sending ? "Sending…" : "Send message"}
            </button>
            <p className="text-center text-xs text-gray-500">
              We use your details only to reply to you. See our <Link href="/privacy" className="underline">privacy policy</Link>.
            </p>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <h2 className="text-center text-3xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
          Good to know
        </h2>
        <div className="mt-8 divide-y divide-gray-200 rounded-2xl bg-white px-6 shadow-sm">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-navy">
                {f.q}
                <span aria-hidden="true" className="text-xl text-gold-dark transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-gray-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
