import Link from "next/link";
import { HOTELS, type HotelKey } from "@/lib/hotels";
import { ONLINE_PAYMENTS, POLICY_LINES } from "@/lib/policies";

// Shown after a guest sends the booking form. Website bookings are requests until reservations confirm them.
export default function BookingRequestReceived({ hotelKey }: { hotelKey: HotelKey }) {
  const hotel = HOTELS[hotelKey];

  return (
    <div className="bg-cream px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="mt-6 text-3xl font-semibold text-navy sm:text-4xl" style={{ fontFamily: "var(--font-playfair)" }}>
          Booking request received
        </h1>
        <p className="mt-3 text-gray-700">
          Thank you for choosing {hotel.name}. Your booking is <strong>not confirmed yet</strong>: our reservations team
          will check availability and contact you on WhatsApp or by phone to confirm.
        </p>

        <div className="mt-8 rounded-xl bg-cream p-6 text-left">
          <h2 className="font-semibold text-navy">What happens next</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-700">
            <li>Reservations check availability for your dates.</li>
            <li>We contact you on WhatsApp or by phone to confirm.</li>
            <li>{ONLINE_PAYMENTS ? "We send you a secure Paystack link to pay for your stay, or you can pay at the hotel." : "You pay at the hotel when you arrive."}</li>
          </ol>
          <h2 className="mt-5 font-semibold text-navy">Good to know</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
            {POLICY_LINES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-sm text-gray-600">
          Questions or changes? Contact {hotel.shortName} reservations on {hotel.phoneDisplay} or {hotel.email}.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={hotel.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white hover:opacity-90"
          >
            Chat on WhatsApp
          </a>
          <Link href={hotel.path} className="rounded-full border border-navy/30 px-6 py-3 font-semibold text-navy hover:bg-cream">
            Back to {hotel.shortName}
          </Link>
        </div>
      </div>
    </div>
  );
}
