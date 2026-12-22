"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { GalleryItem } from "./productMedia";

interface ProductMediaThumbProps {
  item: GalleryItem;
  sizes: string;
  imageClassName?: string;
  /** "sm" for the small lightbox strip, "md" for the desktop strip */
  badgeSize?: "sm" | "md";
}

/**
 * Thumbnail for a gallery item; videos get their cover image plus a play badge.
 * Decorative only (alt=""), because the surrounding button carries the accessible label.
 */
export default function ProductMediaThumb({
  item,
  sizes,
  imageClassName = "object-contain",
  badgeSize = "md",
}: ProductMediaThumbProps) {
  const isVideo = item.kind !== "image";
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Resized by Shopify's CDN through the site-wide image loader (src/lib/image-loader.ts)
  const src = item.kind === "image" ? item.url : item.poster;
  const showImage = src && failedSrc !== src;

  return (
    <>
      {showImage ? (
        <Image
          src={src}
          alt=""
          fill
          className={imageClassName}
          sizes={sizes}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        // No cover image (or it failed to load): a dark tile instead of a broken-image icon
        <span
          className={`absolute inset-0 rounded-[inherit] ${isVideo ? "bg-[#2E251F]" : "bg-[#F3EDE5]"}`}
          aria-hidden="true"
        />
      )}

      {isVideo && (
        <span className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
          <span
            className={`rounded-full bg-black/60 text-white flex items-center justify-center shadow ${
              badgeSize === "sm" ? "w-6 h-6" : "w-8 h-8"
            }`}
          >
            <svg
              className={badgeSize === "sm" ? "w-3 h-3 ml-0.5" : "w-4 h-4 ml-0.5"}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M8 5.14v13.72a1 1 0 001.5.86l11-6.86a1 1 0 000-1.72l-11-6.86A1 1 0 008 5.14z" />
            </svg>
          </span>
        </span>
      )}
    </>
  );
}
