import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Hubtel Online Checkout (https://payproxyapi.hubtel.com/items/initiate).
 * The customer is redirected to Hubtel's hosted page to pay by Mobile Money or card;
 * Hubtel then calls our callback URL with the result.
 *
 * Environment variables (set in Vercel):
 *   HUBTEL_CLIENT_ID, HUBTEL_CLIENT_SECRET   API credentials from your Hubtel dashboard
 *   HUBTEL_MERCHANT_ACCOUNT                  your merchant account number
 *   HUBTEL_CALLBACK_SECRET                   long random string; part of the callback URL so only Hubtel's calls are accepted
 *   SUPABASE_SERVICE_ROLE_KEY                lets the callback record the payment (server only)
 *   NEXT_PUBLIC_SITE_URL                     your live address (used for the return / callback links)
 *
 * "Pay online" appears at checkout automatically once the four HUBTEL_* variables exist.
 */
const API_BASE = process.env.HUBTEL_API_BASE ?? "https://payproxyapi.hubtel.com";

export const hubtelConfigured = () =>
  Boolean(process.env.HUBTEL_CLIENT_ID && process.env.HUBTEL_CLIENT_SECRET && process.env.HUBTEL_MERCHANT_ACCOUNT && process.env.HUBTEL_CALLBACK_SECRET);

export interface CheckoutInput {
  reference: string; amount: number; description: string; callbackUrl: string; returnUrl: string; cancellationUrl: string;
}

const pick = (o: unknown, key: string): unknown => {
  if (!o || typeof o !== "object") return undefined;
  const hit = Object.keys(o).find((k) => k.toLowerCase() === key.toLowerCase());
  return hit ? (o as Record<string, unknown>)[hit] : undefined;
};

export async function initiateHubtelCheckout(i: CheckoutInput): Promise<{ checkoutUrl: string; checkoutId?: string }> {
  const auth = Buffer.from(`${process.env.HUBTEL_CLIENT_ID}:${process.env.HUBTEL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${API_BASE}/items/initiate`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      totalAmount: Math.round(i.amount * 100) / 100,
      description: i.description,
      callbackUrl: i.callbackUrl,
      returnUrl: i.returnUrl,
      cancellationUrl: i.cancellationUrl,
      merchantAccountNumber: process.env.HUBTEL_MERCHANT_ACCOUNT,
      clientReference: i.reference,
    }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const json: unknown = await res.json().catch(() => null);
  const data = pick(json, "data");
  const url = pick(data, "checkoutUrl");
  if (!res.ok || String(pick(json, "responseCode")) !== "0000" || typeof url !== "string") {
    console.error("Hubtel initiate failed", res.status, JSON.stringify(json)?.slice(0, 500));
    throw new Error("Could not start the online payment");
  }
  const id = pick(data, "checkoutId");
  return { checkoutUrl: url, checkoutId: typeof id === "string" ? id : undefined };
}

/** Builds the return/cancel/callback URLs for an order and opens a Hubtel checkout session. */
export function startHubtelPayment(o: { orderNumber: string; email: string; total: number; origin: string }) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? o.origin).replace(/\/$/, "");
  const track = `${site}/track?number=${encodeURIComponent(o.orderNumber)}&email=${encodeURIComponent(o.email)}`;
  return initiateHubtelCheckout({
    reference: o.orderNumber, amount: o.total, description: `Agyapa Tiles order ${o.orderNumber}`,
    callbackUrl: `${site}/api/payments/hubtel/callback?s=${encodeURIComponent(process.env.HUBTEL_CALLBACK_SECRET ?? "")}`,
    returnUrl: `${track}&placed=1`, cancellationUrl: `${track}&cancelled=1`,
  });
}

export interface HubtelCallback { reference: string; amount: number; success: boolean; transactionId?: string }

/** Reads Hubtel's callback body (field names are matched case-insensitively). Returns null if it isn't usable. */
export function parseHubtelCallback(body: unknown): HubtelCallback | null {
  const data = pick(body, "data");
  const reference = pick(data, "clientReference");
  const amount = Number(pick(data, "amount"));
  if (typeof reference !== "string" || !reference || !Number.isFinite(amount)) return null;
  const code = String(pick(body, "responseCode") ?? "");
  const status = String(pick(data, "status") ?? pick(body, "status") ?? "").toLowerCase();
  const tx = pick(data, "transactionId") ?? pick(data, "checkoutId");
  return { reference, amount, success: code === "0000" && status === "success", transactionId: typeof tx === "string" ? tx : undefined };
}

/** Constant-time comparison of the secret in the callback URL. */
export function callbackSecretValid(given: string | null): boolean {
  const expected = process.env.HUBTEL_CALLBACK_SECRET;
  if (!expected || !given) return false;
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(given), h(expected));
}
