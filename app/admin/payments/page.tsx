import Link from "next/link";
import { headers } from "next/headers";
import { anyLoginConfigured, currentRole } from "@/lib/admin-auth";
import { HOTELS } from "@/lib/hotels";
import { formatNaira } from "@/lib/rooms";
import { listPayments, paymentStorageReady, type PaymentRecord } from "@/lib/payments/store";
import { paystackConfigured, paystackMode } from "@/lib/payments/paystack";
import LoginForm from "../LoginForm";
import CreateLinkForm from "./CreateLinkForm";
import { cancelLinkAction } from "./actions";

const lagosTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" }) : "";

const badge: Record<PaymentRecord["status"], string> = {
  pending: "bg-amber-100 text-amber-900",
  paid: "bg-green-100 text-green-900",
  cancelled: "bg-gray-200 text-gray-700",
};

export default async function PaymentsAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const role = await currentRole();
  if (!role) return <LoginForm error={error} configured={anyLoginConfigured()} next="/admin/payments" />;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "ikadhotels.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const siteUrl = `${proto}://${host}`;
  const payments = paymentStorageReady() ? await listPayments() : [];

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/admin" className="text-sm text-gray-600 hover:underline">
        ← Staff area
      </Link>
      <h1 className="mt-2 text-3xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
        Payment links
      </h1>

      {!paystackConfigured() ? (
        <p className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Paystack is not connected yet. You can create links, but guests will see &ldquo;online payment is not available yet&rdquo;
          until a PAYSTACK_SECRET_KEY is added in Vercel.
        </p>
      ) : paystackMode() === "test" ? (
        <p className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
          Paystack is in <strong>test mode</strong>. Payments use test cards and no real money moves.
        </p>
      ) : null}

      <div className="mt-6">
        <CreateLinkForm siteUrl={siteUrl} />
      </div>

      <h2 className="mt-10 text-xl font-semibold text-navy">Recent links</h2>
      <p className="mt-1 text-sm text-gray-600">
        When a link shows <strong>paid</strong>, record the payment in the PMS against the guest&apos;s reservation.
      </p>
      {payments.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-6 text-center text-sm text-gray-600 shadow-sm">No payment links yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {payments.map((p) => (
            <div key={p.id} className="rounded-xl bg-white p-5 text-sm shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-navy">
                    {p.guestName} · {p.guestPhone}
                  </p>
                  <p className="text-gray-600">
                    {HOTELS[p.hotelKey].shortName} · {p.roomType} · {p.checkIn} to {p.checkOut} ({p.nights} night{p.nights > 1 ? "s" : ""})
                  </p>
                  <p className="text-gray-500">
                    Created {lagosTime(p.createdAt)} by {p.createdBy}
                    {p.staffNote ? ` · ${p.staffNote}` : ""}
                  </p>
                  {p.status === "paid" && (
                    <p className="text-green-800">
                      Paid {lagosTime(p.paidAt)} · ref {p.paidReference}
                      {p.paidChannel ? ` · ${p.paidChannel}` : ""}
                    </p>
                  )}
                  {p.status === "cancelled" && (
                    <p className="text-gray-500">
                      Cancelled {lagosTime(p.cancelledAt)} by {p.cancelledBy}
                      {p.cancelReason ? `: ${p.cancelReason}` : ""}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${badge[p.status]}`}>{p.status}</span>
                  <p className="mt-1 text-lg font-semibold text-navy">{formatNaira(p.total)}</p>
                  <p className="text-xs text-gray-500">
                    room {formatNaira(p.roomTotal)} + fee {formatNaira(p.fee)}
                  </p>
                </div>
              </div>
              {p.status === "pending" && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs text-gray-500">Link / cancel</summary>
                  <p className="mt-2 break-all font-mono text-xs">{`${siteUrl}/pay/${p.id}`}</p>
                  <form action={cancelLinkAction} className="mt-2 flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={p.id} />
                    <input name="by" required placeholder="Your name" className="rounded border border-gray-300 px-2 py-1 text-xs" />
                    <input name="reason" placeholder="Reason" className="rounded border border-gray-300 px-2 py-1 text-xs" />
                    <button className="rounded-full border border-red-300 px-3 py-1 text-xs font-medium text-red-700">Cancel link</button>
                  </form>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
