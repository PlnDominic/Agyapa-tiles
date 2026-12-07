"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

/** Re-opens Hubtel for an unpaid order, and (after returning from Hubtel) refreshes until the payment is confirmed. */
export function PayOnline({ number, email, watch }: { number: string; email: string; watch?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!watch) return;
    let n = 0;
    const t = setInterval(() => { if (++n > 15) clearInterval(t); else router.refresh(); }, 4000); // up to ~1 minute
    return () => clearInterval(t);
  }, [watch, router]);

  async function pay() {
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/payments/hubtel/initiate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order_number: number, email }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "We couldn't open the payment page.");
      window.location.href = data.checkout_url;
    } catch (e) { setError(e instanceof Error ? e.message : "We couldn't open the payment page."); setBusy(false); }
  }

  return (
    <div className="rounded-3xl bg-brand-50 p-5">
      <p className="font-semibold text-brand-800">{watch ? "Confirming your payment…" : "Payment not completed"}</p>
      <p className="mt-1 text-sm text-brand-800/80">{watch ? "This page updates by itself. If you've already paid, it can take a minute to confirm." : "Your order is saved. Pay online to confirm it."}</p>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-brand-800">{error}</p>}
      <Button className="mt-4" onClick={pay} disabled={busy}>{busy ? "Opening…" : watch ? "Haven't paid yet? Pay now" : "Complete payment"}</Button>
    </div>
  );
}
