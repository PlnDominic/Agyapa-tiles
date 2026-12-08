import { getSettings, getStoreCategories } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

/** llms.txt: a plain-text summary of the business for AI assistants (ChatGPT, Claude, Perplexity, Gemini…). */
export async function GET() {
  const [s, cats] = await Promise.all([getSettings(), getStoreCategories()]);
  const lines = [
    `# ${s.store_name}`,
    "",
    `> ${s.store_name} sells floor tiles, wall tiles and bathroom and building supplies in Ghana, with online ordering and delivery. Slogan: "We serve our customers best."`,
    "",
    "## About",
    `- Location: ${s.address}`,
    `- Phone: ${s.phone}`,
    ...(s.email ? [`- Email: ${s.email}`] : []),
    "- Stocks Twyford-brand tiles in floor, polished, rustic and wall ranges, plus toilets, basins, taps, doors, mirrors, paint and hardware.",
    "- Prices are in Ghana cedis (GH₵). Tiles are sold per carton.",
    "",
    "## How to buy",
    "- Browse the catalogue, add items to the bag and pay online with Mobile Money or card (processed by Hubtel).",
    `- Delivery: ${s.delivery_fee === 0 ? "free" : money(s.delivery_fee)} per order; free delivery on orders from ${money(s.free_delivery_threshold)}.`,
    `- Order tracking: ${SITE_URL}/track (order number and email), or sign in to see all orders in one account.`,
    "",
    "## Key pages",
    `- [Home](${SITE_URL}/): overview of the shop`,
    `- [All products](${SITE_URL}/shop): searchable catalogue with prices and photos`,
    ...cats.map((c) => `- [${c.name}](${SITE_URL}/shop?category=${c.slug}): ${c.description ?? c.name}`),
    "",
    "## Notes",
    "- Product pages show price per carton (or per piece), size, finish, product code and stock status.",
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
}
