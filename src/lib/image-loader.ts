"use client";

/** A Shopify CDN image resized to `width` px (other URLs are returned unchanged). */
export function shopifyImageUrl(src: string, width: number): string {
  if (!src.startsWith("https://cdn.shopify.com/")) return src;
  try {
    const url = new URL(src);
    url.searchParams.set("width", String(width));
    return url.toString();
  } catch {
    return src;
  }
}

/**
 * next/image loader that does NOT use Vercel's Image Optimization (it's metered, and once
 * the plan's quota runs out every image returns 402 Payment Required).
 *
 * - Shopify images (cdn.shopify.com): Shopify's CDN resizes them for free via `?width=`
 *   and serves WebP/AVIF automatically, the same way Shopify themes and Hydrogen do.
 * - Files in /public: already exported at web size (see public/**.webp), served as they are.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("https://cdn.shopify.com/")) return shopifyImageUrl(src, width);

  // Local / other files: the width hint keeps each srcset entry distinct; the file is served as-is
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
