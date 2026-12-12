import type { Metadata } from "next";
import { HOTEL_LIST } from "@/lib/hotels";

export const metadata: Metadata = {
  title: "You are offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
        No internet connection
      </h1>
      <p className="mt-4 text-gray-600">
        Check your data or Wi-Fi and try again. You can still call the hotel directly:
      </p>
      <ul className="mt-8 space-y-4">
        {HOTEL_LIST.map((hotel) => (
          <li key={hotel.path} className="rounded-xl bg-cream p-5">
            <p className="font-semibold text-navy">{hotel.name}</p>
            <a href={`tel:${hotel.phone}`} className="mt-1 inline-block text-lg font-medium text-gold-dark underline">
              {hotel.phoneDisplay}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
