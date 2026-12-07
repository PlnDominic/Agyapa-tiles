"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Silently adds a guest order to the signed-in customer's account, then refreshes the page. */
export function ClaimOrder({ number, email }: { number: string; email: string }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    fetch("/api/orders/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, email }) })
      .then((r) => r.json()).then((d) => { if (d.claimed) router.refresh(); }).catch(() => {});
  }, [number, email, router]);
  return null;
}
