import Link from "next/link";
import { HOTELS } from "@/lib/hotels";
import { formatNaira } from "@/lib/rooms";
import { POLICIES } from "@/lib/policies";
import { loadPayment } from "@/lib/payments/store";
import { canBePaid, confirmPayment } from "@/lib/payments/service";
import { paystackConfigured } from "@/lib/payments/paystack";
import { startPayment } from "./actions";

const ERRORS: Record<string, string> = {
  accept: "Please tick the box to accept the hotel policies.",
  email: "Please enter a valid email address. Paystack sends your receipt there.",
  unavailable: "Online payment is not available yet. Please contact the hotel to pay.",
  busy: "Too many attempts. Please wait a while or contact the hotel.",
  closed: "This payment link is no longer open.",
  gateway: "We couldn't reach Paystack just now. Please try again in a minute.",
};

const Shell = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto max-w-lg px-5 py-12">
    <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">{children}</div>
  </div>
);

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; reference?: string; trxref?: string }>;
}) {
  const { id } = await params;
  const { error, reference, trxref } = await searchParams;
  let record = await loadPayment(id);

  if (!record) {
    return (
      <Shell>
        <h1 className="text-2xl font-semibold text-navy">Payment link not found</h1>
        <p className="mt-3 text-gray-600">Please check the link, or contact the hotel on WhatsApp.</p>
      </Shell>
    );
  }

  // Returning from Paystack: check with Paystack directly before showing anything as paid.
  let returnStatus: string | null = null;
  const ref = reference ?? trxref;
  if (ref && record.status !== "paid") {
    returnStatus = (await confirmPayment(id, ref)).status;
    record = (await loadPayment(id)) ?? record;
  }

  const hotel = HOTELS[record.hotelKey];

  const summary = (
    <dl className="mt-6 space-y-2 text-sm">
      {[
        ["Hotel", hotel.name],
        ["Guest", record.guestName],
        ["Room", record.roomType],
        ["Check-in", `${record.checkIn}, from ${POLICIES.checkIn}`],
        ["Check-out", `${record.checkOut}, by ${POLICIES.checkOut}`],
        [`${record.nights} night${record.nights > 1 ? "s" : ""} × ${formatNaira(record.nightlyRate)}`, formatNaira(record.roomTotal)],
        ["Card payment fee", formatNaira(record.fee)],
      ].map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="text-gray-600">{k}</dt>
          <dd className="text-right font-medium text-gray-900">{v}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-gray-200 pt-3 text-base">
        <dt className="font-semibold text-navy">Total</dt>
        <dd className="font-semibold text-navy">{formatNaira(record.total)}</dd>
      </div>
    </dl>
  );

  if (record.status === "paid") {
    return (
      <Shell>
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">Payment received</p>
        <h1 className="mt-2 text-2xl font-semibold text-navy">Thank you, your room is confirmed</h1>
        <p className="mt-3 text-gray-600">
          Paystack has sent a receipt to {record.guestEmail || "your email"}. Show this page or your receipt at check-in.
        </p>
        {summary}
        <p className="mt-6 text-xs text-gray-500">Reference: {record.paidReference}</p>
        <a href={hotel.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 block rounded-full bg-navy py-3 text-center font-semibold text-white">
          Message the hotel on WhatsApp
        </a>
      </Shell>
    );
  }

  if (!canBePaid(record)) {
    return (
      <Shell>
        <h1 className="text-2xl font-semibold text-navy">This payment link is closed</h1>
        <p className="mt-3 text-gray-600">
          {record.status === "cancelled" ? "The hotel has cancelled this link." : "The dates on this link have passed."} Please contact{" "}
          {hotel.name} on WhatsApp for help.
        </p>
        <a href={hotel.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 block rounded-full bg-navy py-3 text-center font-semibold text-white">
          WhatsApp {hotel.shortName}
        </a>
      </Shell>
    );
  }

  const message =
    (error && ERRORS[error]) ||
    (returnStatus === "failed" && "The payment did not go through. You have not been charged; you can try again.") ||
    (returnStatus === "pending" && "We are still waiting for Paystack to confirm your payment. Refresh this page in a minute.") ||
    (returnStatus === "mismatch" && "Your payment needs checking by the hotel. They will contact you shortly.") ||
    null;

  return (
    <Shell>
      <p className="text-sm font-semibold uppercase tracking-wider text-gold-dark">Ikad Hotels · secure payment</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy">Pay for your stay</h1>
      <p className="mt-2 text-sm text-gray-600">Your room has been confirmed by our reservations team. Pay below to secure it.</p>
      {summary}

      {message && <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}

      {paystackConfigured() ? (
        <form action={startPayment} className="mt-6 space-y-4">
          <input type="hidden" name="id" value={record.id} />
          <label className="block text-sm font-medium text-gray-800">
            Email for your receipt
            <input
              type="email"
              name="email"
              required
              defaultValue={record.guestEmail}
              maxLength={160}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-navy focus:outline-none"
            />
          </label>
          <label className="flex items-start gap-3 text-sm text-gray-800">
            <input type="checkbox" name="accept" value="yes" required className="mt-0.5 h-4 w-4" />
            <span>
              I accept the <Link href="/policies" target="_blank" className="underline">hotel policies</Link>. {POLICIES.refunds}
            </span>
          </label>
          <button type="submit" className="w-full rounded-full bg-navy py-3.5 font-semibold text-white hover:bg-gold hover:text-navy">
            Pay {formatNaira(record.total)} with Paystack
          </button>
          <p className="text-center text-xs text-gray-500">
            You will be taken to Paystack to pay securely. Ikad Hotels never sees your card details.
          </p>
        </form>
      ) : (
        <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Online payment is not available yet. Please contact {hotel.name} on {hotel.phoneDisplay} to pay.
        </p>
      )}
    </Shell>
  );
}
