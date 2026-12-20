import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Send the old *.vercel.app address to the real domain so search engines see one site.
  async redirects() {
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    const rules = [
      // Photos were renamed from .jpg to .webp; keep any old address (e.g. in the database) working.
      { source: "/products/:name.jpg", destination: "/products/:name.webp", permanent: true },
    ];
    if (!site || new URL(site).hostname.endsWith(".vercel.app")) return rules;
    return [...rules, { source: "/:path*", has: [{ type: "host" as const, value: "agyapa-tiles.vercel.app" }], destination: `${site}/:path*`, permanent: true }];
  },
  images: {
    // Every image is already a right-sized WebP, so serve files as they are. This keeps Vercel's paid
    // Image Optimization (transformations, cache reads/writes) at zero. Re-run scripts/convert-images.py for new files.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
};

export default nextConfig;
