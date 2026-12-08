/** Shared Google Analytics helpers (browser only). */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-NHEY5ZZHME"; // "off" disables
export const gaId = () => (GA_ID && /^G-[A-Z0-9]{6,14}$/.test(GA_ID) ? GA_ID : null);

/** Pages that show personal details: Analytics must send nothing from them (except the sanitised purchase event). */
export const SENSITIVE_PATHS = ["/checkout", "/track", "/account", "/login"];
export const isSensitivePath = (path: string) => SENSITIVE_PATHS.some((p) => path.startsWith(p));

type GaWindow = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; __gaReady?: boolean } & Record<string, unknown>;
const w = () => window as unknown as GaWindow;

/** Loads gtag.js once for normal (public) page tracking. */
export function ensureGa(pageView: boolean) {
  const id = gaId();
  if (!id) return null;
  const g = w();
  g.dataLayer = g.dataLayer || [];
  if (!g.gtag) {
    g.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      (g.dataLayer as unknown[]).push(arguments); // gtag requires the real `arguments` object
    };
  }
  if (!g.__gaReady) {
    g.__gaReady = true;
    g.gtag("js", new Date());
    g.gtag("config", id, pageView ? {} : { send_page_view: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(s);
  }
  return g.gtag;
}

/** Google's opt-out switch: while true, Analytics sends nothing from this page. */
export function setGaDisabled(disabled: boolean) {
  const id = gaId();
  if (id) w()[`ga-disable-${id}`] = disabled;
}

export interface PurchaseData {
  orderNumber: string; total: number; shipping: number;
  items: { sku: string | null; name: string; price: number; quantity: number }[];
}

/**
 * GA4 "purchase" event. Contains only the order number, items and amounts; no name, email, phone or address.
 *
 * It is sent from a tiny hidden frame (a page on this site) that is removed straight afterwards. The order-tracking page itself stays
 * closed to Analytics (its address contains the customer's email), and the frame reports a clean address
 * (/order-confirmation) and referrer instead of the real ones.
 */
export function trackPurchase(p: PurchaseData) {
  const id = gaId();
  if (!id) return false;
  const origin = window.location.origin;
  const event = {
    transaction_id: p.orderNumber, value: p.total, currency: "GHS", shipping: p.shipping,
    items: p.items.map((i) => ({ item_id: i.sku ?? i.name, item_name: i.name, price: i.price, quantity: i.quantity })),
    page_location: `${origin}/order-confirmation`, page_title: "Order confirmation", page_referrer: `${origin}/`,
  };
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.referrerPolicy = "no-referrer"; // the frame must not reveal the order-tracking address (it contains the email)
  frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
  // /ga-purchase.html sends the event and removes the frame; the data travels in the #fragment, which no server ever receives.
  frame.src = `/ga-purchase.html#${encodeURIComponent(JSON.stringify({ id, event }))}`;
  document.body.appendChild(frame);
  setTimeout(() => frame.remove(), 20_000); // safety net if Google is unreachable
  return true;
}
