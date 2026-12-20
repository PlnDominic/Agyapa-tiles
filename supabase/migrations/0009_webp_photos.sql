-- Product photos moved from .jpg to .webp (smaller, faster). Point existing rows at the new files.
update public.products set image_url = regexp_replace(image_url, '^/products/(.+)\.jpg$', '/products/\1.webp') where image_url ~ '^/products/.+\.jpg$';
