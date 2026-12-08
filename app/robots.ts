import type { MetadataRoute } from "next";
import { AI_CRAWLERS, PRIVATE_PATHS, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const disallow = PRIVATE_PATHS.map((p) => `${p}${p === "/api" || p === "/admin" ? "/" : ""}`);
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: [...disallow, "/*?q=", "/*&q="] }, // don't index internal search result pages
      { userAgent: AI_CRAWLERS, allow: "/", disallow }, // AI assistants may read the public catalogue
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
