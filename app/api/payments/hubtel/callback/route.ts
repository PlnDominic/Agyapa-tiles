import { NextResponse, after } from "next/server";
import { callbackSecretValid, parseHubtelCallback } from "@/lib/hubtel";
import { createServiceClient } from "@/lib/supabase/admin";
import { sendOrderConfirmation } from "@/lib/mailer";

/**
 * Hubtel posts the payment result here. The URL carries a secret (?s=…) that only Hubtel was given.
 * The payment is recorded only if the reference exists and the amount equals the order total (see record_payment()).
 * Every authenticated call is written to payment_events (and the logs) so a missed payment can be diagnosed.
 */
export async function POST(req: Request) {
  if (!callbackSecretValid(new URL(req.url).searchParams.get("s"))) {
    console.warn("Hubtel callback rejected: bad or missing secret");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const raw = await req.text();
  let body: unknown = null;
  try { body = JSON.parse(raw); } catch { /* not JSON */ }
  console.log("Hubtel callback received:", raw.slice(0, 2000));

  const cb = parseHubtelCallback(body);
  let result = "unrecognised_payload";
  let status = 400;
  let reply: Record<string, unknown> = { error: "Unrecognised payload" };

  if (cb && !cb.success) { result = "not_successful"; status = 200; reply = { ok: true, recorded: false }; }
  else if (cb) {
    try {
      const { data, error } = await createServiceClient().rpc("record_payment", { p_order_number: cb.reference, p_amount: cb.amount, p_reference: cb.transactionId ?? null });
      if (error) throw error;
      result = String(data); status = 200; reply = { ok: true, result };
      // Only the first successful call returns "paid" (repeats are "already_paid"), so the email goes out once.
      if (result === "paid" && cb) after(() => sendOrderConfirmation(cb.reference));
    } catch (e) {
      console.error("Hubtel callback error", e);
      result = "error"; status = 500; reply = { error: "Could not record payment" }; // Hubtel retries on non-2xx
    }
  }
  if (result !== "paid" && result !== "already_paid") console.warn("Hubtel callback outcome:", result, cb?.reference, cb?.amount);

  try {
    await createServiceClient().from("payment_events").insert({
      reference: cb?.reference ?? null, amount: cb?.amount ?? null, success: cb?.success ?? null, result,
      payload: body ?? { raw: raw.slice(0, 2000) },
    });
  } catch { /* logging must never break the callback */ }
  return NextResponse.json(reply, { status });
}
