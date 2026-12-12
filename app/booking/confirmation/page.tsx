import type { Metadata } from "next";
import BookingRequestReceived from "@/components/BookingRequestReceived";

export const metadata: Metadata = {
  title: { absolute: "Booking request received | Ikad Hotel & Suites Victoria Island" },
  robots: { index: false, follow: false },
};

export default function BookingConfirmation() {
  return <BookingRequestReceived hotelKey="victoria-island" />;
}
