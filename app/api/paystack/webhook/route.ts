import { NextRequest, NextResponse } from "next/server";
import { webhookIsGenuine } from "@/lib/payments/paystack";
import { confirmPayment } from "@/lib/payments/service";

// Paystack calls this when a payment succeeds, even if the guest closed the browser before coming back.
// Set the webhook URL in the Paystack dashboard to https://ikadhotels.com/api/paystack/webhook.
// We never trust the event body: confirmPayment() asks Paystack again and checks the amount.

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!webhookIsGenuine(raw, request.headers)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string; metadata?: { payment_id?: string } | string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: true });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    const metadata = typeof event.data.metadata === "string" ? safeJson(event.data.metadata) : event.data.metadata;
    const paymentId = metadata?.payment_id;
    if (typeof paymentId === "string") {
      try {
        await confirmPayment(paymentId, event.data.reference);
      } catch (error) {
        // Return 500 so Paystack retries later.
        console.error("[paystack webhook] confirm failed:", error);
        return NextResponse.json({ error: "retry" }, { status: 500 });
      }
    }
  }
  return NextResponse.json({ ok: true });
}

function safeJson(text: string): { payment_id?: string } | undefined {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
