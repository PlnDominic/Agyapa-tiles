import { NextResponse } from "next/server";
import { z } from "zod";
import { hubtelConfigured, startHubtelPayment } from "@/lib/hubtel";
import { trackOrder } from "@/lib/store";

const schema = z.object({ order_number: z.string().trim().min(3).max(40), email: z.string().trim().email().max(200) });

/** Re-opens the Hubtel payment page for an existing unpaid order (order number + email must match). */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  if (!hubtelConfigured()) return NextResponse.json({ error: "Online payment is not available right now." }, { status: 400 });
  const detail = await trackOrder(parsed.data.order_number, parsed.data.email);
  if (!detail) return NextResponse.json({ error: "We couldn't find that order." }, { status: 404 });
  const o = detail.order;
  if (o.payment_status === "paid") return NextResponse.json({ error: "This order is already paid." }, { status: 409 });
  if (o.status === "cancelled") return NextResponse.json({ error: "This order was cancelled." }, { status: 409 });
  try {
    const { checkoutUrl } = await startHubtelPayment({ orderNumber: o.order_number, email: o.email, total: o.total, origin: new URL(req.url).origin });
    return NextResponse.json({ checkout_url: checkoutUrl });
  } catch {
    return NextResponse.json({ error: "We couldn't open the payment page. Please try again in a moment." }, { status: 502 });
  }
}
