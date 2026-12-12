import { createTransporter, smtpUserFor } from "@/lib/mailer";
import { getGuestEmailTemplate, getHotelEmailTemplate, type BookingData } from "@/lib/emailTemplates";
import { HOTELS } from "@/lib/hotels";
import { VI_ROOMS, YABA_ROOMS } from "@/lib/rooms";
import { POLICIES } from "@/lib/policies";
import { NextRequest, NextResponse } from "next/server";

// Booking requests from the website booking forms. The price is worked out here from lib/rooms.ts,
// never taken from the browser, so the emails always show the real rate.

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const isoDate = (value: unknown) => (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "");

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Your booking could not be read. Please try again." }, { status: 400 });
  }

  // Hidden field that people never see; bots fill it in.
  if (clean(body.website, 200)) return NextResponse.json({ success: true });

  const hotelLocation = body.hotelLocation === "yaba" ? "yaba" : body.hotelLocation === "victoria-island" ? "victoria-island" : null;
  const name = clean(body.name, 120);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 30);
  const notes = clean(body.notes, 500);
  const checkIn = isoDate(body.checkIn);
  const checkOut = isoDate(body.checkOut);
  const adults = Math.max(1, Math.min(2, Number(body.adults) || 1));
  const children = Math.max(0, Math.min(1, Number(body.children) || 0));
  const rooms = hotelLocation === "yaba" ? YABA_ROOMS : VI_ROOMS;
  const room = rooms.find((r) => r.type === clean(body.roomType, 40));
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const nights = checkIn && checkOut ? Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000) : 0;

  const errors: string[] = [];
  if (!hotelLocation) errors.push("Choose a hotel.");
  if (!room) errors.push("Choose a room type.");
  if (name.length < 2) errors.push("Enter your full name.");
  if (phone.replace(/\D/g, "").length < 10) errors.push("Enter a valid phone number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email address.");
  if (!checkIn || checkIn < today) errors.push("Choose a check-in date from today onwards.");
  if (nights < 1 || nights > 60) errors.push("Check-out must be 1 to 60 nights after check-in.");
  if (adults + children > POLICIES.maxGuests) errors.push(`Each room takes a maximum of ${POLICIES.maxGuests} guests.`);
  if (errors.length || !hotelLocation || !room) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  const booking: BookingData = {
    name,
    email,
    phone,
    checkIn,
    checkOut,
    roomType: room.type,
    nights,
    amount: room.price,
    total: room.price * nights,
    hotelLocation,
    adults,
    children,
    notes,
  };
  const hotel = HOTELS[hotelLocation];

  try {
    const transporter = createTransporter(hotelLocation);
    const from = smtpUserFor(hotelLocation);

    // The hotel copy matters most; send it first and fail loudly if it can't go.
    await transporter.sendMail({
      from,
      to: process.env[hotelLocation === "victoria-island" ? "VICTORIA_ISLAND_EMAIL" : "YABA_EMAIL"] || hotel.email,
      cc: process.env.ADMIN_EMAIL,
      replyTo: email || undefined,
      subject: `Booking request - ${name} - ${room.type}, ${checkIn} (${nights} night${nights > 1 ? "s" : ""})`,
      html: getHotelEmailTemplate(booking),
    });

    if (email) {
      try {
        await transporter.sendMail({
          from,
          to: email,
          replyTo: hotel.email,
          subject: `Booking request received - Ikad Hotels ${hotel.shortName}`,
          html: getGuestEmailTemplate(booking),
        });
      } catch (error) {
        console.error("[send-booking-email] Guest copy failed:", error);
      }
    }
  } catch (error) {
    console.error("[send-booking-email] Hotel email failed:", error);
    return NextResponse.json(
      { error: `We couldn't send your booking request. Please WhatsApp ${hotel.shortName} reservations on ${hotel.phoneDisplay}.` },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, total: booking.total, nights });
}
