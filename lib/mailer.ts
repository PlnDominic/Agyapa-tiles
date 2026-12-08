import "server-only";
import nodemailer from "nodemailer";
import { createServiceClient } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/seo";

/**
 * Order emails (Nodemailer over SMTP). Server-only.
 * Env: SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS,
 *      MAIL_FROM (optional, e.g. "Agyapa Tiles <orders@agyapa-tiles.com>"), ORDER_NOTIFY_EMAIL (optional shop copy).
 * Nothing here may ever break a payment: every failure is caught and logged.
 */
export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const ghs = (n: number) => `GH₵${Number(n).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Addr = { line1?: string; line2?: string; city?: string; region?: string; landmark?: string };
type Item = { name: string; sku: string | null; unit: string | null; unit_price: number; quantity: number };
type Order = {
  order_number: string; email: string; full_name: string; phone: string; shipping_address: Addr;
  subtotal: number; shipping_fee: number; total: number; payment_status: string; created_at: string;
};

function transport() {
  const port = Number(process.env.SMTP_PORT ?? 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

function render(o: Order, items: Item[], forShop: boolean) {
  const a = o.shipping_address ?? {};
  const addr = [a.line1, a.line2, a.city, a.region, a.landmark && `Near ${a.landmark}`].filter(Boolean).map(esc).join(", ");
  const track = `${SITE_URL}/track?order=${encodeURIComponent(o.order_number)}`;
  const rows = items.map((i) => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee">${esc(i.name)}${i.sku ? `<br><span style="color:#888;font-size:12px">${esc(i.sku)}</span>` : ""}</td><td style="padding:10px 0;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td><td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right">${ghs(i.unit_price * i.quantity)}</td></tr>`).join("");
  const heading = forShop ? `New paid order ${esc(o.order_number)}` : "Thank you, your order is confirmed";
  const intro = forShop
    ? `${esc(o.full_name)} (${esc(o.phone)}, ${esc(o.email)}) has paid online.`
    : `Hi ${esc(o.full_name.split(" ")[0])}, we have received your payment and we are preparing your order.`;
  const html = `<div style="background:#f5f5f7;padding:24px 12px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1d1d1f">
<div style="max-width:560px;margin:0 auto;background:#fff;padding:32px 28px">
<p style="margin:0 0 20px;font-weight:700;letter-spacing:.04em;color:#c8102e">AGYAPA TILES</p>
<h1 style="margin:0 0 8px;font-size:22px">${heading}</h1>
<p style="margin:0 0 20px;color:#555;line-height:1.5">${intro}</p>
<p style="margin:0 0 16px"><strong>Order ${esc(o.order_number)}</strong> · ${esc(new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }))}</p>
<table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="color:#888;text-align:left"><th style="padding-bottom:6px;font-weight:500">Item</th><th style="font-weight:500">Qty</th><th style="text-align:right;font-weight:500">Total</th></tr>${rows}</table>
<table style="width:100%;margin-top:14px;font-size:14px"><tr><td style="color:#666">Subtotal</td><td style="text-align:right">${ghs(o.subtotal)}</td></tr><tr><td style="color:#666">Delivery</td><td style="text-align:right">${o.shipping_fee > 0 ? ghs(o.shipping_fee) : "Free"}</td></tr><tr><td style="padding-top:8px;font-weight:700">Total paid</td><td style="padding-top:8px;text-align:right;font-weight:700">${ghs(o.total)}</td></tr></table>
<p style="margin:22px 0 4px;font-size:13px;color:#888">Delivering to</p><p style="margin:0;line-height:1.5">${esc(o.full_name)}<br>${addr}</p>
<p style="margin:26px 0 0"><a href="${track}" style="display:inline-block;background:#c8102e;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">${forShop ? "Open order" : "Track your order"}</a></p>
<p style="margin:26px 0 0;font-size:12px;color:#888;line-height:1.5">Questions? Call 024 596 7229. Afari, off Abuakwa–Bibiani Road.</p>
</div></div>`;
  const text = [heading, intro, `Order ${o.order_number}`, ...items.map((i) => `- ${i.name} x${i.quantity}  ${ghs(i.unit_price * i.quantity)}`), `Delivery: ${o.shipping_fee > 0 ? ghs(o.shipping_fee) : "Free"}`, `Total paid: ${ghs(o.total)}`, `Deliver to: ${o.full_name}, ${[a.line1, a.line2, a.city, a.region].filter(Boolean).join(", ")}`, `Track: ${track}`].join("\n");
  return { html, text };
}

/** Sends the customer's order confirmation (and a copy to the shop if ORDER_NOTIFY_EMAIL is set). Never throws. */
export async function sendOrderConfirmation(orderNumber: string): Promise<void> {
  if (!mailConfigured()) { console.warn("Order email skipped: SMTP is not configured"); return; }
  try {
    const sb = createServiceClient();
    const { data: order } = await sb.from("orders").select("*").ilike("order_number", orderNumber).single();
    if (!order) { console.warn("Order email: order not found", orderNumber); return; }
    const { data: items } = await sb.from("order_items").select("name, sku, unit, unit_price, quantity").eq("order_id", order.id);
    const o = order as unknown as Order, list = (items ?? []) as Item[];
    const from = process.env.MAIL_FROM || `Agyapa Tiles <${process.env.SMTP_USER}>`;
    const t = transport();
    const c = render(o, list, false);
    await t.sendMail({ from, to: o.email, subject: `Order ${o.order_number} confirmed · Agyapa Tiles`, html: c.html, text: c.text });
    const shop = process.env.ORDER_NOTIFY_EMAIL;
    if (shop) {
      const s = render(o, list, true);
      await t.sendMail({ from, to: shop, replyTo: o.email, subject: `New paid order ${o.order_number} · ${ghs(o.total)}`, html: s.html, text: s.text });
    }
    console.log("Order email sent:", o.order_number);
  } catch (e) {
    console.error("Order email failed:", e instanceof Error ? e.message : e);
  }
}
