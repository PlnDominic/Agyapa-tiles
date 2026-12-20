import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, abs, e164 } from "@/lib/seo";
import { countProducts, getStoreCategories, getCategorySamples, getProducts, getSettings } from "@/lib/store";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Story } from "@/components/home/Story";
import { Bento } from "@/components/home/Bento";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { Calculator } from "@/components/home/Calculator";
import { Stats } from "@/components/home/Stats";
import { TrackingPreview } from "@/components/home/TrackingPreview";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [categories, featuredList, tiles, samples, total, settings] = await Promise.all([
    getStoreCategories(), getProducts({ featured: true, inStock: true, limit: 12 }), getProducts({ tilesOnly: true, inStock: true, sort: "price-asc", limit: 400 }),
    getCategorySamples(), countProducts(), getSettings(),
  ]);
  const featured = [...featuredList, ...tiles.filter((t) => !featuredList.some((f) => f.id === t.id))].slice(0, 8);
  const hero = featured;
  const org = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Store", "HomeAndConstructionBusiness"], "@id": `${SITE_URL}/#business`, name: settings.store_name, url: SITE_URL,
        slogan: "We serve our customers best", description: "Floor, wall and bathroom tiles, doors, taps and building supplies in Ghana, with online ordering and delivery.",
        logo: abs("/brand/logo-full.webp"), image: abs("/brand/hero-bg.jpg"), telephone: e164(settings.phone), ...(settings.email ? { email: settings.email } : {}),
        address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "GH" },
        areaServed: { "@type": "Country", name: "Ghana" }, currenciesAccepted: "GHS", paymentAccepted: "Mobile Money, Credit Card, Debit Card",
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`,
      },
      {
        "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: settings.store_name, inLanguage: "en-GH", publisher: { "@id": `${SITE_URL}/#business` },
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
      },
    ],
  };
  return (
    <>
      <JsonLd data={org} />
      <Hero />
      <Marquee />
      <FeaturedCarousel products={featured.slice(0, 8)} />
      <Story products={hero} />
      <Bento categories={categories} samples={samples} />
      <Calculator products={tiles} />
      <TrackingPreview />
      <Stats stats={[
        { value: total, label: "Products in the catalogue" },
        { value: categories.length, label: "Collections to browse" },
        { value: settings.free_delivery_threshold, prefix: "GH₵ ", label: "Free delivery from" },
        { value: 6, label: "Tracking milestones per order" },
      ]} />
      <FinalCTA />
    </>
  );
}
