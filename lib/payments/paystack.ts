import { createHmac, timingSafeEqual } from "node:crypto";

// Server-only Paystack calls. The secret key lives only in Vercel (PAYSTACK_SECRET_KEY) and is never
// sent to the browser. Amounts go to Paystack in kobo (naira × 100).

const API = process.env.PAYSTACK_API_BASE || "https://api.paystack.co";

export const paystackConfigured = () => /^sk_(test|live)_/.test(process.env.PAYSTACK_SECRET_KEY ?? "");
export const paystackMode = () => (process.env.PAYSTACK_SECRET_KEY ?? "").startsWith("sk_live_") ? "live" : "test";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const body = (await response.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: unknown };
  if (!response.ok || body.status !== true) {
    throw new Error(`Paystack ${path.split("?")[0]} failed (${response.status}): ${body.message ?? "no message"}`);
  }
  return body.data as T;
}

export function initializeTransaction(input: {
  email: string;
  amountNaira: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  return call<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: Math.round(input.amountNaira * 100),
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    }),
  });
}

export interface VerifiedTransaction {
  status: string;
  reference: string;
  amount: number; // kobo
  currency: string;
  channel?: string;
  paid_at?: string;
  metadata?: { payment_id?: string } | string | null;
}

export const verifyTransaction = (reference: string) =>
  call<VerifiedTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);

const equalHex = (a: string, b: string) => {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

/**
 * Checks a webhook really came from Paystack. Supports the current `Paystack-Signature` header
 * (needs PAYSTACK_WEBHOOK_SECRET, the whsec_ value from the dashboard) and the older
 * `x-paystack-signature` header (signed with the secret key).
 */
export function webhookIsGenuine(rawBody: string, headers: Headers, nowSeconds = Math.floor(Date.now() / 1000)) {
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const modern = headers.get("paystack-signature");
  if (modern && signingSecret) {
    const parts = modern.split(",").map((p) => p.trim());
    const t = parts.find((p) => p.startsWith("t="))?.slice(2);
    if (!t || Math.abs(nowSeconds - Number(t)) > 300) return false;
    const expected = createHmac("sha512", signingSecret).update(`${t}.${rawBody}`).digest("hex");
    return parts
      .filter((p) => p.startsWith("v1="))
      .map((p) => p.slice(3).split(":").pop() ?? "")
      .some((sig) => equalHex(sig, expected));
  }

  const legacy = headers.get("x-paystack-signature");
  if (legacy && paystackConfigured()) {
    const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY as string).update(rawBody).digest("hex");
    return equalHex(legacy, expected);
  }
  return false;
}
