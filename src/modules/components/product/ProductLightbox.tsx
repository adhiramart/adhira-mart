"use client";

import React, { useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useBodyScrollLock } from "@/modules/hooks/useBodyScrollLock";
import type { GalleryItem } from "./productMedia";
import ProductMediaThumb from "./ProductMediaThumb";
import ProductVideoPlayer, { ProductExternalVideo, VIDEO_CONTROLS_SELECTOR } from "./ProductVideoPlayer";

interface ProductLightboxProps {
  isOpen: boolean;
  items: GalleryItem[];
  currentIndex: number;
  productTitle: string;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const SWIPE_THRESHOLD = 50;

export default function ProductLightbox({
  isOpen,
  items,
  currentIndex,
  productTitle,
  onClose,
  onNavigate,
}: ProductLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const total = items.length;
  const currentItem = items[currentIndex];

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    onNavigate((currentIndex - 1 + total) % total);
  }, [currentIndex, total, onNavigate]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    onNavigate((currentIndex + 1) % total);
  }, [currentIndex, total, onNavigate]);

  // Lock background scroll while open
  useBodyScrollLock(isOpen);

  // Focus the close button once when the lightbox opens (not on every image change)
  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => closeButtonRef.current?.focus({ preventScroll: true }), 50);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  // Keep the active thumbnail visible in the strip
  useEffect(() => {
    if (!isOpen) return;
    const strip = thumbStripRef.current;
    const active = strip?.querySelector<HTMLElement>(`[data-thumb-index="${currentIndex}"]`);
    active?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [isOpen, currentIndex]);

  // Touch swipe: left/right to change image, swipe down to close
  const handleTouchStart = (e: React.TouchEvent) => {
    if (
      e.touches.length !== 1 || // ignore pinch gestures
      (e.target as Element).closest?.(VIDEO_CONTROLS_SELECTOR) // seeking a video, not swiping
    ) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) handleNext();
      else handlePrev();
    } else if (dy > SWIPE_THRESHOLD * 2 && Math.abs(dy) > Math.abs(dx)) {
      onClose();
    }
  };

  if (!isOpen || !currentItem) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${productTitle} image gallery lightbox`}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-black/95 select-none animate-fade-in overscroll-contain pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      onClick={onClose}
    >
      {/* Top Header bar */}
      <div
        className="w-full flex items-center justify-between px-4 sm:px-8 py-3 sm:py-6 z-20 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image Position Indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="bg-white/15 text-white text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-full">
            {currentIndex + 1} / {total}
          </span>
          <span className="text-white/70 text-xs sm:text-sm font-medium truncate max-w-[200px] sm:max-w-md hidden sm:inline">
            {productTitle}
          </span>
        </div>

        {/* Action Controls: Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image lightbox (Escape)"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 active:bg-white/35 text-white flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Main Image Viewport */}
      <div
        className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16 py-2 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Previous Button (hidden on phones: swipe instead) */}
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous product image"
            className="hidden sm:flex absolute left-6 z-20 w-14 h-14 rounded-full bg-white/10 hover:bg-white/25 active:bg-white/35 text-white items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {/* Center Image Container */}
        <div
          className="relative w-full sm:w-[70vw] md:w-[60vw] max-w-[850px] h-full max-h-[82dvh] flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {currentItem.kind === "video" ? (
            <ProductVideoPlayer
              key={currentItem.id}
              video={currentItem}
              productTitle={productTitle}
              className="rounded-2xl animate-fade-in"
            />
          ) : currentItem.kind === "external" ? (
            <ProductExternalVideo
              key={currentItem.id}
              video={currentItem}
              productTitle={productTitle}
              className="rounded-2xl"
            />
          ) : (
            <Image
              key={currentItem.url}
              src={currentItem.url}
              alt={currentItem.alt || `${productTitle} - Image ${currentIndex + 1}`}
              fill
              priority
              draggable={false}
              className="object-contain drop-shadow-2xl animate-fade-in"
              sizes="(max-width: 768px) 100vw, 850px"
            />
          )}
        </div>

        {/* Next Button (hidden on phones: swipe instead) */}
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next product image"
            className="hidden sm:flex absolute right-6 z-20 w-14 h-14 rounded-full bg-white/10 hover:bg-white/25 active:bg-white/35 text-white items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Strip (if multiple images) */}
      {total > 1 && (
        <div
          className="w-full py-3 sm:py-4 px-4 sm:px-8 z-20 flex justify-center items-center shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            ref={thumbStripRef}
            className="flex gap-2 sm:gap-3 p-1.5 bg-white/5 rounded-2xl max-w-full overflow-x-auto overscroll-x-contain no-scrollbar"
          >
            {items.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                data-thumb-index={idx}
                onClick={() => onNavigate(idx)}
                aria-label={`Jump to ${item.kind === "image" ? "image" : "video"} ${idx + 1}`}
                aria-current={idx === currentIndex ? "true" : undefined}
                className={`relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-opacity ${
                  idx === currentIndex
                    ? "border-white opacity-100"
                    : "border-transparent opacity-50 hover:opacity-80"
                }`}
              >
                <ProductMediaThumb
                  item={item}
                  alt={item.alt || `Thumbnail ${idx + 1}`}
                  sizes="64px"
                  imageClassName="object-cover"
                  badgeSize="sm"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
