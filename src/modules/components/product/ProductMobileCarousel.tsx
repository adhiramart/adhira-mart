"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import type { GalleryItem } from "./productMedia";
import ProductVideoPlayer, { ProductExternalVideo, VIDEO_CONTROLS_SELECTOR } from "./ProductVideoPlayer";

interface ProductMobileCarouselProps {
  items: GalleryItem[];
  productTitle: string;
  onImageClick: (index: number) => void;
  selectedImageIndex?: number;
}

export default function ProductMobileCarousel({
  items,
  productTitle,
  onImageClick,
  selectedImageIndex,
}: ProductMobileCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: items.length > 1,
    align: "start",
    skipSnaps: false,
    dragFree: false,
    // Dragging a video's progress bar must seek, not swipe to the next slide
    watchDrag: (_api, evt) => !(evt.target as Element | null)?.closest?.(VIDEO_CONTROLS_SELECTOR),
  });

  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Synchronize when variant selection changes the active image
  useEffect(() => {
    if (
      emblaApi &&
      typeof selectedImageIndex === "number" &&
      selectedImageIndex >= 0 &&
      selectedImageIndex < items.length
    ) {
      emblaApi.scrollTo(selectedImageIndex);
    }
  }, [emblaApi, selectedImageIndex, items.length]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  // Sliding window of pagination dots centred on the active slide
  const MAX_DOTS = 7;
  const dotCount = Math.min(items.length, MAX_DOTS);
  const dotStart = Math.min(
    Math.max(0, selectedIndex - Math.floor(MAX_DOTS / 2)),
    Math.max(0, items.length - MAX_DOTS)
  );
  const visibleDots = Array.from({ length: dotCount }, (_, i) => dotStart + i);

  if (items.length === 0) {
    return (
      <div className="w-full aspect-square bg-white border border-[#EAE1D6] rounded-3xl flex items-center justify-center text-muted">
        No image available
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden block lg:hidden">
      {/* Embla Viewport */}
      <div ref={emblaRef} className="overflow-hidden w-full">
        <div className="flex touch-pan-y touch-pinch-zoom -ml-3">
          {items.map((item, index) => (
            <div
              key={item.id || index}
              className="flex-[0_0_100%] min-w-0 pl-3"
            >
              {item.kind === "video" ? (
                <div className="w-full relative aspect-square border border-[#EAE1D6] rounded-3xl overflow-hidden">
                  <ProductVideoPlayer
                    video={item}
                    productTitle={productTitle}
                    isActive={index === selectedIndex}
                  />
                </div>
              ) : item.kind === "external" ? (
                <div className="w-full relative aspect-square border border-[#EAE1D6] rounded-3xl overflow-hidden">
                  <ProductExternalVideo video={item} productTitle={productTitle} />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onImageClick(index)}
                  className="w-full relative aspect-square bg-white border border-[#EAE1D6] rounded-3xl overflow-hidden block text-left focus:outline-none focus:ring-2 focus:ring-[#845731]/40 group"
                  aria-label={`View ${productTitle} image ${index + 1} of ${items.length} full screen`}
                >
                  <Image
                    src={item.url}
                    alt={item.alt || `${productTitle} - image ${index + 1}`}
                    fill
                    priority={index === 0}
                    className="object-contain p-4"
                    sizes="(max-width: 1024px) 100vw, 400px"
                  />

                  {/* Subtle Tap to Enlarge Indicator */}
                  <div className="absolute bottom-3 right-3 bg-black/40 text-white rounded-full p-2 opacity-80" aria-hidden="true">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                    </svg>
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Nav Chevrons (if multiple images) */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-primary shadow-md flex items-center justify-center transition-all focus:outline-none"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-primary shadow-md flex items-center justify-center transition-all focus:outline-none"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Counter Pill & Dots */}
      {items.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-3 min-w-0">
          {/* Show at most MAX_DOTS dots in a window that follows the active slide,
              so products with many images never overflow the screen width */}
          <div className="flex items-center gap-1.5 min-w-0">
            {visibleDots.map((idx) => {
              const isActive = idx === selectedIndex;
              // Shrink the dots at the window edges to hint that more images exist
              const isEdge =
                (idx === dotStart && dotStart > 0) ||
                (idx === dotStart + visibleDots.length - 1 &&
                  dotStart + visibleDots.length < items.length);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(idx)}
                  aria-label={`Go to slide ${idx + 1}${items[idx]?.kind === "image" ? "" : " (video)"}`}
                  aria-current={isActive ? "true" : undefined}
                  className="py-2 px-0.5 -my-2 flex items-center shrink-0"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-6 h-2 bg-[#845731]"
                        : isEdge
                          ? "w-1.5 h-1.5 bg-[#D8CCC0]"
                          : "w-2 h-2 bg-[#D8CCC0] hover:bg-[#B8A899]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="text-xs font-semibold text-muted shrink-0 tabular-nums">
            {selectedIndex + 1} / {items.length}
          </span>
        </div>
      )}
    </div>
  );
}
