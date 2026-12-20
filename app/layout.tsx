import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Agyapa Tiles | Floor, Wall & Bathroom Tiles in Ghana", template: "%s | Agyapa Tiles" },
  description: "Agyapa Tiles sells polished, rustic and wall tiles, toilets, basins, taps, doors and building supplies in Ghana. Pay online with Mobile Money or card and get it delivered.",
  applicationName: "Agyapa Tiles",
  keywords: ["tiles Ghana", "floor tiles", "wall tiles", "polished tiles", "rustic tiles", "Twyford tiles", "bathroom fittings", "Bibiani", "Agyapa Tiles"],
  icons: { icon: "/brand/logo-mark.webp", apple: "/brand/logo-mark.webp" },
  openGraph: {
    type: "website", siteName: "Agyapa Tiles", locale: "en_GH", title: "Agyapa Tiles | Floor, Wall & Bathroom Tiles in Ghana",
    description: "We serve our customers best. Browse tiles and building supplies and pay online with Mobile Money or card.",
    images: [{ url: "/brand/hero-bg.jpg", width: 1672, height: 941, alt: "Agyapa Tiles" }],
  },
  twitter: { card: "summary_large_image", title: "Agyapa Tiles", description: "Floor, wall and bathroom tiles in Ghana. Pay online, delivered to you.", images: ["/brand/hero-bg.jpg"] },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } : undefined,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
