"use client";

import { useEffect } from "react";
import { trackPurchase, type PurchaseData } from "@/lib/analytics";

/** Records one Google Analytics purchase per paid order, shortly after the customer returns from Hubtel. */
export function PurchaseEvent({ order, createdAt }: { order: PurchaseData; createdAt: string }) {
  useEffect(() => {
    if (Date.now() - new Date(createdAt).getTime() > 2 * 60 * 60 * 1000) return; // only fresh orders, not old links
    const key = `ga-purchase-${order.orderNumber}`;
    try { if (localStorage.getItem(key)) return; } catch { /* storage blocked: still send once per page view */ }
    if (trackPurchase(order)) { try { localStorage.setItem(key, "1"); } catch { /* ignore */ } }
  }, [order, createdAt]);
  return null;
}
