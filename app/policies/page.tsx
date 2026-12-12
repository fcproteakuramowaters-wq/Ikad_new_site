import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/InfoPage";
import { POLICIES } from "@/lib/policies";
import { HOTEL_LIST } from "@/lib/hotels";

export const metadata: Metadata = {
  alternates: { canonical: "/policies" },
  title: { absolute: "Hotel Policies | Ikad Hotels Victoria Island & Yaba, Lagos" },
  description: `Check-in from ${POLICIES.checkIn}, check-out by ${POLICIES.checkOut}, up to ${POLICIES.maxGuests} guests per room, payment terms and more. All Ikad Hotels policies in one place.`,
  openGraph: { title: "Ikad Hotels policies", url: "/policies", type: "website" },
};

export default function PoliciesPage() {
  return (
    <InfoPage
      eyebrow="Good to know"
      title="Hotel policies"
      intro="These apply at both Ikad hotels, in Victoria Island and Yaba. If anything is unclear, message the front desk before you book."
    >
      <InfoSection id="times" title="Check-in and check-out">
        <ul>
          <li>Check-in is from {POLICIES.checkIn}.</li>
          <li>Check-out is by {POLICIES.checkOut}.</li>
          <li>{POLICIES.earlyCheckIn}</li>
          <li>{POLICIES.lateCheckOut}</li>
          <li>Early check-in and late check-out depend on availability, so ask the front desk first.</li>
        </ul>
      </InfoSection>

      <InfoSection id="guests" title="Guests per room">
        <p>
          Each room takes a maximum of {POLICIES.maxGuests} guests, children included. We do not add extra beds. If you
          are more than {POLICIES.maxGuests}, please book a second room.
        </p>
      </InfoSection>

      <InfoSection id="payment" title="Payment and refunds">
        <ul>
          <li>{POLICIES.payment}</li>
          <li>Sending a booking request on this website does not charge you anything.</li>
          <li>Your room is confirmed once the hotel contacts you and payment is made.</li>
          <li>{POLICIES.refunds}</li>
        </ul>
        <p>
          Our staff will never ask for your card number or bank PIN by WhatsApp, phone or email. If someone does, please
          do not reply, and call the hotel directly.
        </p>
      </InfoSection>

      <InfoSection id="services" title="Services">
        <ul>
          <li>{POLICIES.frontDesk}</li>
          <li>{POLICIES.laundry}</li>
          <li>{POLICIES.shuttle}</li>
        </ul>
      </InfoSection>

      <InfoSection id="parking-pets" title="Parking and pets">
        <ul>
          <li>
            Victoria Island has on-site parking for up to 5 cars. Let the front desk know before you arrive so a space
            can be kept for you.
          </li>
          <li>Parking in Yaba is limited. Please call the hotel before you arrive to check.</li>
          <li>Pets are allowed at Victoria Island only, with an extra charge. Tell reservations when you book.</li>
        </ul>
      </InfoSection>

      <InfoSection id="questions" title="Questions">
        <p>Speak to the hotel you are booking:</p>
        <ul>
          {HOTEL_LIST.map((hotel) => (
            <li key={hotel.path}>
              {hotel.name}: <a href={`tel:${hotel.phone}`}>{hotel.phoneDisplay}</a> or{" "}
              <a href={hotel.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
          ))}
        </ul>
        <p>
          You can also use our <Link href="/contact">contact form</Link>. How we handle your details is explained in our{" "}
          <Link href="/privacy">privacy policy</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
