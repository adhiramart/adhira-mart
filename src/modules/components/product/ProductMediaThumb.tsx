import React from "react";
import Image from "next/image";
import { getItemThumbnail, type GalleryItem } from "./productMedia";

interface ProductMediaThumbProps {
  item: GalleryItem;
  alt: string;
  sizes: string;
  imageClassName?: string;
  /** "sm" for the small lightbox strip, "md" for the desktop strip */
  badgeSize?: "sm" | "md";
}

/** Thumbnail for a gallery item; videos get their cover image plus a play badge. */
export default function ProductMediaThumb({
  item,
  alt,
  sizes,
  imageClassName = "object-contain",
  badgeSize = "md",
}: ProductMediaThumbProps) {
  const src = getItemThumbnail(item);
  const isVideo = item.kind !== "image";

  return (
    <>
      {src ? (
        <Image src={src} alt={alt} fill className={imageClassName} sizes={sizes} />
      ) : (
        <span className="absolute inset-0 bg-[#14100D]" aria-hidden="true" />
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
