/** Public address of the site (no trailing slash). Set NEXT_PUBLIC_SITE_URL in Vercel to your real domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`);

/** Pages that should never be crawled or indexed (private, transactional or duplicate-content). */
export const PRIVATE_PATHS = ["/admin", "/api", "/account", "/login", "/cart", "/checkout", "/track", "/auth", "/ga-purchase.html"];

/** Crawlers of AI assistants and answer engines. Allowed on public pages so the shop can be found and cited. */
export const AI_CRAWLERS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "anthropic-ai",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "CCBot",
];

/** Safe JSON for a <script type="application/ld+json"> tag. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** "024 596 7229" -> "+233245967229" */
export const e164 = (phone: string) => {
  const d = phone.replace(/[^\d+]/g, "");
  return d.startsWith("+") ? d : d.startsWith("0") ? `+233${d.slice(1)}` : d;
};
