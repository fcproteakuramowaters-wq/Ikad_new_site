"use client";

import { useActionState, useMemo, useState } from "react";
import { HOTELS, type HotelKey } from "@/lib/hotels";
import { VI_ROOMS, YABA_ROOMS, formatNaira } from "@/lib/rooms";
import { withPaystackFee } from "@/lib/payments/fees";
import { createLinkAction, type CreateState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-navy focus:outline-none";

/** 0803… or +234 803… → 234803… for wa.me links. */
const waNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits;
};

export default function CreateLinkForm({ siteUrl }: { siteUrl: string }) {
  const [state, action, pending] = useActionState<CreateState, FormData>(createLinkAction, {});
  const [hotelKey, setHotelKey] = useState<HotelKey>("victoria-island");
  const [roomType, setRoomType] = useState(VI_ROOMS[0].type);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [copied, setCopied] = useState(false);

  const rooms = hotelKey === "yaba" ? YABA_ROOMS : VI_ROOMS;
  const room = rooms.find((r) => r.type === roomType) ?? rooms[0];
  const nights = checkIn && checkOut ? Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000) : 0;
  const preview = useMemo(() => (nights > 0 ? withPaystackFee(room.price * nights) : null), [room, nights]);

  const created = state.created;
  const link = created ? `${siteUrl}/pay/${created.id}` : "";
  const waText = created
    ? `Hello ${created.guestName}, your room at ${HOTELS[created.hotelKey as HotelKey].name} is confirmed. ` +
      `Please pay ${formatNaira(created.total)} for your full stay through this secure Paystack link: ${link}\n\n` +
      `The amount includes a small card payment fee. Please note that all payments are non-refundable. Thank you.`
    : "";

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-navy">Create a payment link</h2>
      <p className="mt-1 text-sm text-gray-600">
        Only create a link after you have confirmed the room is available. The guest pays the full stay plus the Paystack fee.
      </p>

      <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-gray-800">
          Hotel
          <select
            name="hotelKey"
            value={hotelKey}
            onChange={(e) => {
              const key = e.target.value as HotelKey;
              setHotelKey(key);
              setRoomType((key === "yaba" ? YABA_ROOMS : VI_ROOMS)[0].type);
            }}
            className={field}
          >
            <option value="victoria-island">Victoria Island</option>
            <option value="yaba">Yaba</option>
          </select>
        </label>
        <label className="text-sm font-medium text-gray-800">
          Room
          <select name="roomType" value={roomType} onChange={(e) => setRoomType(e.target.value)} className={field}>
            {rooms.map((r) => (
              <option key={r.type} value={r.type}>
                {r.type} ({formatNaira(r.price)}/night)
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-800">
          Check-in
          <input type="date" name="checkIn" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800">
          Check-out
          <input type="date" name="checkOut" required value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800">
          Guest name
          <input name="guestName" required maxLength={120} className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800">
          Guest WhatsApp / phone
          <input name="guestPhone" required maxLength={30} inputMode="tel" className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800">
          Guest email <span className="font-normal text-gray-500">(optional, they can add it when paying)</span>
          <input name="guestEmail" type="email" maxLength={160} className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800">
          Your name
          <input name="staffName" required maxLength={60} className={field} />
        </label>
        <label className="text-sm font-medium text-gray-800 sm:col-span-2">
          Note for the team <span className="font-normal text-gray-500">(optional, not shown to the guest)</span>
          <input name="staffNote" maxLength={300} className={field} />
        </label>

        <div className="rounded-lg bg-cream p-4 text-sm sm:col-span-2">
          {preview ? (
            <dl className="grid grid-cols-2 gap-1">
              <dt className="text-gray-600">
                {room.type}, {nights} night{nights > 1 ? "s" : ""}
              </dt>
              <dd className="text-right">{formatNaira(preview.amount)}</dd>
              <dt className="text-gray-600">Paystack fee</dt>
              <dd className="text-right">{formatNaira(preview.fee)}</dd>
              <dt className="font-semibold text-navy">Guest pays</dt>
              <dd className="text-right font-semibold text-navy">{formatNaira(preview.total)}</dd>
            </dl>
          ) : (
            <p className="text-gray-600">Choose the dates to see the total.</p>
          )}
        </div>

        {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-navy py-3 font-semibold text-white hover:bg-gold hover:text-navy disabled:opacity-60 sm:col-span-2"
        >
          {pending ? "Creating…" : "Create payment link"}
        </button>
      </form>

      {created && (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
          <p className="font-semibold text-green-900">Link created for {created.guestName}</p>
          <p className="mt-2 break-all font-mono text-xs text-gray-800">{link}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(waText).then(() => setCopied(true))}
              className="rounded-full border border-navy/30 px-4 py-2 font-medium text-navy"
            >
              {copied ? "Message copied" : "Copy message"}
            </button>
            <a
              href={`https://wa.me/${waNumber(created.guestPhone)}?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white"
            >
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
