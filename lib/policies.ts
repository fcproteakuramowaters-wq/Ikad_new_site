// Hotel policies for both Ikad hotels. One source of truth: the contact page FAQ, booking emails,
// booking confirmation pages and the chat assistant all read from here. Change a policy here only.

export const POLICIES = {
  checkIn: "12 noon",
  checkOut: "11:30am",
  maxGuests: 2,
  earlyCheckIn: "Early check-in (before 12 noon) costs half of the room rate, on top of the full rate for the night.",
  lateCheckOut: "Late check-out (after 11:30am) costs half of the room rate.",
  payment: "Payment (deposit) is made at the hotel.",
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
