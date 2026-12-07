import { NextResponse } from "next/server";
import { callbackSecretValid, parseHubtelCallback } from "@/lib/hubtel";
import { createServiceClient } from "@/lib/supabase/admin";

/**
 * Hubtel posts the payment result here. The URL carries a secret (?s=…) that only Hubtel was given.
 * The payment is recorded only if the reference exists and the amount equals the order total (see record_payment()).
 */
export async function POST(req: Request) {
  if (!callbackSecretValid(new URL(req.url).searchParams.get("s"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body: unknown = await req.json().catch(() => null);
  const cb = parseHubtelCallback(body);
  if (!cb) return NextResponse.json({ error: "Unrecognised payload" }, { status: 400 });
  if (!cb.success) return NextResponse.json({ ok: true, recorded: false }); // failed/cancelled: the order stays unpaid

  try {
    const { data, error } = await createServiceClient().rpc("record_payment", { p_order_number: cb.reference, p_amount: cb.amount, p_reference: cb.transactionId ?? null });
    if (error) throw error;
    if (data === "amount_mismatch" || data === "not_found") console.error("Hubtel callback rejected:", data, cb.reference, cb.amount);
    return NextResponse.json({ ok: true, result: data });
  } catch (e) {
    console.error("Hubtel callback error", e);
    return NextResponse.json({ error: "Could not record payment" }, { status: 500 }); // Hubtel retries on non-2xx
  }
}
