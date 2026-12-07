import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isDemo } from "@/lib/config";

const schema = z.object({ number: z.string().trim().min(3).max(40), email: z.string().trim().email().max(200) });

/** Attaches a guest order to the signed-in customer's account (order number + email must match). */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  if (isDemo) return NextResponse.json({ claimed: false });
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  const { data, error } = await sb.rpc("claim_order", { p_number: parsed.data.number, p_email: parsed.data.email });
  if (error) return NextResponse.json({ error: "Could not add the order to your account" }, { status: 500 });
  return NextResponse.json({ claimed: Boolean(data) });
}
