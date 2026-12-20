#!/usr/bin/env python3
"""Convert every JPG/PNG under public/products and public/brand to WebP (resized), then delete the originals.

Usage: python3 scripts/convert-images.py            # run from the project root
Product photos are capped at 800px (plus a 320px -sm copy for thumbnails), the hero at 1920px. Logos keep their size (transparency is preserved).
Safe to re-run: files that are already .webp are left alone.
"""
import glob, os
from PIL import Image

CAPS = {"public/products": (800, 76), "public/brand/hero-bg": (1920, 72)}
KEEP = {"public/brand/hero-bg.jpg"}  # kept as JPG too: social-share previews (Open Graph) are most reliable with JPG

def settings(path):
    for k, v in CAPS.items():
        if path.startswith(k): return v
    return (2000, 90)

saved = before = after = 0
for path in sorted(glob.glob("public/products/*") + glob.glob("public/brand/*")):
    if path.endswith("-sm.webp"): continue
    if not path.lower().endswith((".jpg", ".jpeg", ".png")): continue
    cap, q = settings(path)
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA", "P")
    im = im.convert("RGBA" if has_alpha else "RGB")
    s = min(1, cap / max(im.size))
    if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out = os.path.splitext(path)[0] + ".webp"
    im.save(out, "WEBP", quality=q, method=6)
    if path.startswith("public/products"):
        t = im.copy(); t.thumbnail((320, 320), Image.LANCZOS)
        t.save(os.path.splitext(path)[0] + "-sm.webp", "WEBP", quality=72, method=6)
    b, a = os.path.getsize(path), os.path.getsize(out)
    before += b; after += a
    if path not in KEEP: os.remove(path)
print(f"{before/1e6:.1f} MB -> {after/1e6:.1f} MB")
