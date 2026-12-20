import Image from "next/image";
import { TileArt } from "@/components/ui/TileArt";
import type { PatternKey } from "@/lib/types";

/** Product visual: uploaded photo if present, otherwise the generative tile surface. */
export function Thumb({
  pattern, base, accent, imageUrl, seed, className = "", alt, grout, sizes = "(min-width: 1024px) 25vw, 50vw", priority,
}: {
  pattern: PatternKey; base: string; accent: string; imageUrl?: string | null; seed?: string | number;
  className?: string; alt: string; grout?: boolean; sizes?: string; priority?: boolean;
}) {
  if (imageUrl) {
    // Images are served as-is (no Vercel transformation): small slots use the pre-made 320px copy of our own product photos.
    const px = /^(\d+)px$/.exec(sizes)?.[1];
    const src = px && Number(px) <= 160 && imageUrl.startsWith("/products/") ? imageUrl.replace(/\.webp$/, "-sm.webp") : imageUrl;
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <TileArt pattern={pattern} base={base} accent={accent} seed={seed} grout={grout} title={alt} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
