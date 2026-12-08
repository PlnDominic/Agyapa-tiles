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
    if (!site || new URL(site).hostname.endsWith(".vercel.app")) return [];
    return [{ source: "/:path*", has: [{ type: "host" as const, value: "agyapa-tiles.vercel.app" }], destination: `${site}/:path*`, permanent: true }];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
};

export default nextConfig;
