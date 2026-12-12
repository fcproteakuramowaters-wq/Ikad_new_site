// Hotel policies for both Ikad hotels. One source of truth: the contact page FAQ, booking emails,
// booking confirmation pages and the chat assistant all read from here. Change a policy here only.

// Online payment by Paystack link is switched on by setting NEXT_PUBLIC_ONLINE_PAYMENTS=on in Vercel
// (only once the hotel's Paystack account is live). Until then every page keeps saying "pay at the hotel".
export const ONLINE_PAYMENTS = process.env.NEXT_PUBLIC_ONLINE_PAYMENTS === "on";

export const POLICIES = {
  checkIn: "12 noon",
  checkOut: "11:30am",
  maxGuests: 2,
  earlyCheckIn: "Early check-in (before 12 noon) costs half of the room rate, on top of the full rate for the night.",
  lateCheckOut: "Late check-out (after 11:30am) costs half of the room rate.",
  payment: ONLINE_PAYMENTS
    ? "Once we confirm your room, we send you a secure Paystack link to pay for your full stay online (a small card payment fee is added). You can also pay at the hotel."
    : "Payment (deposit) is made at the hotel.",
  /** One-line version for page intros. */
  paymentShort: ONLINE_PAYMENTS
    ? "We confirm on WhatsApp, then send you a secure link to pay online."
    : "We confirm on WhatsApp and you pay at the hotel.",
  refunds: "All payments are non-refundable.",
  laundry: "Laundry service is available at both hotels (charged separately; ask the front desk for prices).",
  shuttle: "We do not offer an airport shuttle or pickup. Guests can use Uber, Bolt or a taxi.",
  frontDesk: "Our front desk is open 24 hours at both hotels.",
};

/** Short policy lines for emails and confirmation pages. */
export const POLICY_LINES = [
  `Check-in from ${POLICIES.checkIn}; check-out by ${POLICIES.checkOut}.`,
  POLICIES.earlyCheckIn,
  POLICIES.lateCheckOut,
  `Maximum ${POLICIES.maxGuests} guests per room.`,
  POLICIES.payment,
  POLICIES.refunds,
];
