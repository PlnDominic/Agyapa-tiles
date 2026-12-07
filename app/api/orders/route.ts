import { NextResponse } from "next/server";
import { z } from "zod";
import { createOrder } from "@/lib/store";
import { hubtelConfigured, initiateHubtelCheckout } from "@/lib/hubtel";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email").max(200),
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(30),
  payment_method: z.enum(["cod", "momo", "bank", "hubtel"]),
  notes: z.string().trim().max(500).optional(),
  address: z.object({
    line1: z.string().trim().min(3, "Please enter your street address").max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2, "Please enter your city").max(100),
    region: z.string().trim().min(2).max(100),
    landmark: z.string().trim().max(200).optional(),
  }),
  items: z.array(z.object({ product_id: z.string().min(1).max(64), quantity: z.number().int().min(1).max(10000) })).min(1, "Your bag is empty").max(50),
});

export async function POST(req: Request) {
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid details" }, { status: 400 });
  if (parsed.data.payment_method === "hubtel" && !hubtelConfigured()) return NextResponse.json({ error: "Online payment is not available right now. Please choose another payment method." }, { status: 400 });
  try {
    const result = await createOrder(parsed.data);
    if (parsed.data.payment_method !== "hubtel") return NextResponse.json(result, { status: 201 });

    // Online payment: hand the customer to Hubtel's hosted checkout. The order already exists (unpaid) either way.
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? new URL(req.url).origin;
    const track = `${site}/track?number=${encodeURIComponent(result.order_number)}&email=${encodeURIComponent(parsed.data.email)}`;
    try {
      const { checkoutUrl } = await initiateHubtelCheckout({
        reference: result.order_number, amount: result.total, description: `Agyapa Tiles order ${result.order_number}`,
        callbackUrl: `${site}/api/payments/hubtel/callback?s=${encodeURIComponent(process.env.HUBTEL_CALLBACK_SECRET!)}`,
        returnUrl: `${track}&placed=1`, cancellationUrl: `${track}&cancelled=1`,
      });
      return NextResponse.json({ ...result, checkout_url: checkoutUrl }, { status: 201 });
    } catch {
      return NextResponse.json({ ...result, checkout_url: null, payment_error: true }, { status: 201 });
    }
  } catch (e) {
    // Messages from create_order() are written to be customer-safe (stock, availability).
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not place order" }, { status: 409 });
  }
}
