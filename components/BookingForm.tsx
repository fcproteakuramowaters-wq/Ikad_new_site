"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { HOTELS, type HotelKey } from "@/lib/hotels";
import { VI_ROOMS, YABA_ROOMS, formatNaira } from "@/lib/rooms";
import { POLICIES, POLICY_LINES } from "@/lib/policies";

// One booking form for both hotels. Guests send a request; reservations confirm on WhatsApp or by phone.
// Accepts the links used around the site: ?room=Deluxe&check_in=YYYY-MM-DD&check_out=YYYY-MM-DD&adults=2&children=0

const CONFIRMATION_PATH: Record<HotelKey, string> = {
  "victoria-island": "/booking/confirmation",
  yaba: "/booking/yaba-confirmation",
};

const GUEST_OPTIONS = [
  { value: "1+0", label: "1 adult" },
  { value: "2+0", label: "2 adults" },
  { value: "1+1", label: "1 adult, 1 child" },
];

const lagosToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const prettyDate = (iso: string) =>
  iso
    ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "-";

const input =
  "mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15";
const labelText = "block text-sm font-medium text-gray-800";
const sectionTitle = "text-lg font-semibold text-navy";

export default function BookingForm({ hotelKey }: { hotelKey: HotelKey }) {
  const hotel = HOTELS[hotelKey];
  const rooms = hotelKey === "yaba" ? YABA_ROOMS : VI_ROOMS;
  const params = useSearchParams();
  const router = useRouter();
  const today = lagosToday();

  const initialRoom = rooms.find((r) => r.type === params.get("room"))?.type ?? rooms[0].type;
  const initialIn = (params.get("check_in") ?? "") >= today ? (params.get("check_in") as string) : "";
  const initialOut = initialIn && (params.get("check_out") ?? "") > initialIn ? (params.get("check_out") as string) : "";
  const adultsParam = Number(params.get("adults")) || 1;
  const childrenParam = Number(params.get("children")) || 0;
  const initialGuests = adultsParam >= 2 ? "2+0" : childrenParam > 0 ? "1+1" : "1+0";

  const [roomType, setRoomType] = useState(initialRoom);
  const [checkIn, setCheckIn] = useState(initialIn);
  const [checkOut, setCheckOut] = useState(initialOut);
  const [guests, setGuests] = useState(initialGuests);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // spam trap, hidden from people
  const [accepted, setAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const room = rooms.find((r) => r.type === roomType) ?? rooms[0];
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000));
  }, [checkIn, checkOut]);
  const total = nights * room.price;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (nights < 1) return setError("Choose a check-out date after your check-in date.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Enter a valid phone or WhatsApp number.");
    if (!accepted) return setError("Please accept the hotel policies.");

    const [adults, children] = guests.split("+").map(Number);
    setSending(true);
    try {
      const response = await fetch("/api/send-booking-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelLocation: hotelKey, roomType, checkIn, checkOut, adults, children, name, phone, email, notes, website }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error || `We couldn't send your request. Please WhatsApp us on ${hotel.phoneDisplay}.`);
        return;
      }
      router.push(CONFIRMATION_PATH[hotelKey]);
    } catch {
      setError(`We couldn't reach the server. Check your connection or WhatsApp us on ${hotel.phoneDisplay}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link href={hotel.path} className="text-sm text-white/70 hover:text-white">
            ← {hotel.name}
          </Link>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "var(--font-playfair)" }}>
            Request a booking
          </h1>
          <p className="mt-2 max-w-2xl text-white/80">
            Send your dates and we&apos;ll confirm on WhatsApp. No payment online: you pay at the hotel.
          </p>
        </div>
      </section>

      <form onSubmit={submit} className="relative mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_360px]">
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>

        <div className="space-y-8">
          <fieldset className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <legend className="sr-only">Room</legend>
            <h2 className={sectionTitle}>1. Choose your room</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {rooms.map((r) => (
                <label
                  key={r.type}
                  className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 transition-colors ${
                    r.type === roomType ? "border-navy bg-cream ring-2 ring-navy/10" : "border-gray-200 hover:border-navy/40"
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="room"
                      value={r.type}
                      checked={r.type === roomType}
                      onChange={() => setRoomType(r.type)}
                      className="mt-1 h-4 w-4 accent-[#1a2332]"
                    />
                    <span>
                      <span className="block font-semibold text-navy">{r.type}</span>
                      <span className="block text-xs text-gray-500">
                        {r.bed} · {r.occupancy}
                      </span>
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold text-navy">
                    {formatNaira(r.price)}
                    <span className="block text-right text-[11px] font-normal text-gray-500">per night</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <legend className="sr-only">Dates and guests</legend>
            <h2 className={sectionTitle}>2. Dates and guests</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className={labelText}>
                Check-in *
                <input
                  type="date"
                  required
                  min={today}
                  value={checkIn}
                  onChange={(e) => {
                    setCheckIn(e.target.value);
                    if (checkOut && checkOut <= e.target.value) setCheckOut(addDays(e.target.value, 1));
                  }}
                  className={input}
                />
              </label>
              <label className={labelText}>
                Check-out *
                <input
                  type="date"
                  required
                  min={checkIn ? addDays(checkIn, 1) : addDays(today, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={input}
                />
              </label>
              <label className={labelText}>
                Guests *
                <select value={guests} onChange={(e) => setGuests(e.target.value)} className={input}>
                  {GUEST_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Check-in from {POLICIES.checkIn}, check-out by {POLICIES.checkOut}. Maximum {POLICIES.maxGuests} guests per room; for more
              people, send a request for each room or WhatsApp us.
            </p>
          </fieldset>

          <fieldset className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <legend className="sr-only">Your details</legend>
            <h2 className={sectionTitle}>3. Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelText}>
                Full name *
                <input required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
              </label>
              <label className={labelText}>
                WhatsApp / phone number *
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="0803 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={input}
                />
              </label>
              <label className={`${labelText} sm:col-span-2`}>
                Email <span className="font-normal text-gray-500">(optional, for a copy of your request)</span>
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
              </label>
              <label className={`${labelText} sm:col-span-2`}>
                Anything we should know? <span className="font-normal text-gray-500">(optional)</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  placeholder="Arrival time, parking, early check-in…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={input}
                />
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className={sectionTitle}>Your request</h2>
            <dl className="mt-4 space-y-2 text-sm">
              {[
                ["Hotel", hotel.name],
                ["Room", `${room.type} · ${formatNaira(room.price)}/night`],
                ["Check-in", prettyDate(checkIn)],
                ["Check-out", prettyDate(checkOut)],
                ["Nights", nights ? String(nights) : "-"],
                ["Guests", GUEST_OPTIONS.find((g) => g.value === guests)?.label ?? ""],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="text-right font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-gray-100 pt-4">
              <span className="text-gray-600">Total</span>
              <span className="text-2xl font-semibold text-navy">{nights ? formatNaira(total) : "-"}</span>
            </div>

            <ul className="mt-5 list-disc space-y-1 rounded-lg bg-cream p-4 pl-8 text-xs text-gray-700">
              {POLICY_LINES.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            <label className="mt-4 flex items-start gap-3 text-sm text-gray-800">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#1a2332]" />
              <span>I have read and accept these <Link href="/policies" target="_blank" className="underline">policies</Link>. We use your details only to handle this request (<Link href="/privacy" target="_blank" className="underline">privacy policy</Link>).</span>
            </label>

            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="mt-5 w-full rounded-full bg-navy py-3.5 font-semibold text-white transition-colors hover:bg-gold hover:text-navy disabled:opacity-60"
            >
              {sending ? "Sending your request…" : "Send booking request"}
            </button>
            <p className="mt-3 text-center text-xs text-gray-500">
              Reservations will confirm on WhatsApp. Prefer to talk?{" "}
              <a href={hotel.whatsapp} target="_blank" rel="noopener noreferrer" className="font-medium text-navy underline">
                WhatsApp {hotel.phoneDisplay}
              </a>
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
