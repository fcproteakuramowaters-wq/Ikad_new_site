import Image from "next/image";
import Link from "next/link";
import { CheckIcon, WhatsAppIcon } from "@/components/Icons";
import { HOTELS, type HotelKey } from "@/lib/hotels";
import { POLICIES } from "@/lib/policies";

const CARDS: { key: HotelKey; image: string; alt: string; bookingPath: string; text: string; points: string[] }[] = [
  {
    key: "victoria-island",
    image: "/ikad/irecep.jpeg",
    alt: "Reception at Ikad Hotel & Suites, Victoria Island",
    bookingPath: "/booking/details",
    text: "Five room types, from smart studios to a master suite with a jacuzzi, by the Eko Hotel Roundabout. Best for business trips, Lekki, Ikoyi and the beaches.",
    points: ["Five room types", "Restaurant & bar", "24/7 power and free Wi-Fi", "Pets welcome (extra charge)"],
  },
  {
    key: "yaba",
    image: "/yaba/entrance.jpg",
    alt: "Entrance of Ikad Hotel Yaba on Borno Way",
    bookingPath: "/booking/yaba-details",
    text: "Comfortable, well-priced Standard and Deluxe rooms on Borno Way (formerly Coolio Hotel). Best for value on the mainland, near UNILAG, YABATECH and Third Mainland Bridge.",
    points: ["Standard and Deluxe rooms", "Bar & restaurant with weekend sports", "24/7 power and free Wi-Fi", "Easy access to the mainland"],
  },
];

export default function BookingPage() {
  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-14 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Book direct</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
            Choose your hotel
          </h1>
          <p className="mt-3 max-w-2xl text-white/80">
            Two hotels in Lagos. Send a booking request and we&apos;ll confirm on WhatsApp; you pay at the hotel. Booking direct always
            gets our best rate.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-2">
        {CARDS.map((card) => {
          const hotel = HOTELS[card.key];
          return (
            <article key={card.key} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="relative aspect-[4/3]">
                <Image src={card.image} alt={card.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">
                  {hotel.shortName}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
                  {hotel.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">{hotel.address.display}</p>
                <p className="mt-4 text-gray-700">{card.text}</p>
                <ul className="mt-5 space-y-2 text-sm text-gray-700">
                  {card.points.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 text-gold-dark" /> {point}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-gray-500">
                  From <span className="text-2xl font-semibold text-navy">{hotel.fromPrice}</span> / night
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={card.bookingPath}
                    className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-gold hover:text-navy"
                  >
                    Request a booking
                  </Link>
                  <Link href={hotel.path} className="rounded-full border border-navy/30 px-6 py-3 text-sm font-semibold text-navy hover:bg-cream">
                    See rooms &amp; photos
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy p-8 text-white md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold" style={{ fontFamily: "var(--font-playfair)" }}>
              Not sure which hotel?
            </h2>
            <p className="mt-2 text-white/80">
              Tell us about your trip and we&apos;ll help you choose. Check-in from {POLICIES.checkIn}, check-out by {POLICIES.checkOut}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {[HOTELS["victoria-island"], HOTELS.yaba].map((hotel) => (
              <a
                key={hotel.key}
                href={hotel.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp {hotel.shortName}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
