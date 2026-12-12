import type { Metadata } from "next";
import BookingRequestReceived from "@/components/BookingRequestReceived";

export const metadata: Metadata = {
  title: { absolute: "Booking request received | Ikad Hotel Yaba" },
  robots: { index: false, follow: false },
};

export default function YabaBookingConfirmation() {
  return <BookingRequestReceived hotelKey="yaba" />;
}
