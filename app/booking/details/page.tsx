import { POLICIES } from "@/lib/policies";
import { Suspense } from "react";
import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: { absolute: "Request a Booking | Ikad Hotel & Suites Victoria Island" },
  description: `Send a booking request to Ikad Hotel & Suites, Victoria Island. ${POLICIES.paymentShort}`,
};

export default function VictoriaIslandBookingPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-cream" />}>
      <BookingForm hotelKey="victoria-island" />
    </Suspense>
  );
}
