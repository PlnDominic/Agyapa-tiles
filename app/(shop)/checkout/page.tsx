import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { hubtelConfigured } from "@/lib/hubtel";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  // Online payment appears automatically once the Hubtel keys are set on the server.
  return <CheckoutForm hubtel={hubtelConfigured()} />;
}
