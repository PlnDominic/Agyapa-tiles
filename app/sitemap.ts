import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600; // refresh hourly so new products appear without a redeploy

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/privacy`, lastModified: new Date("2026-12-08"), changeFrequency: "yearly", priority: 0.3 },
  ];
  try {
    const { products, categorySlugs } = await getSitemapData();
    return [
      ...pages,
      ...categorySlugs.map((slug) => ({ url: `${SITE_URL}/shop?category=${slug}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
      ...products.map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: new Date(p.updated), changeFrequency: "weekly" as const, priority: 0.7 })),
    ];
  } catch {
    return pages; // never fail the sitemap because the catalogue could not be read
  }
}
