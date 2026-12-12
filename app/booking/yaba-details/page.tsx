import { POLICIES } from "@/lib/policies";
import { Suspense } from "react";
import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: { absolute: "Request a Booking | Ikad Hotel Yaba" },
  description: `Send a booking request to Ikad Hotel Yaba on Borno Way. ${POLICIES.paymentShort}`,
};

export default function YabaBookingPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-cream" />}>
      <BookingForm hotelKey="yaba" />
    </Suspense>
  );
}
