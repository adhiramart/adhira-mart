"use client";

import React, { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Link from "next/link";
import { ShopifyProduct } from "@/lib/products";
import ProductsCard from "@/modules/components/common/ProductsCard";

interface ProductCarouselSectionProps {
  id: string;
  title: string;
  subtitle?: string;
  products: ShopifyProduct[];
  viewAllHref: string;
  sectionClassName?: string;
  badgeLabel?: string;
}

export default function ProductCarouselSection({
  id,
  title,
  subtitle,
  products,
  viewAllHref,
  sectionClassName = "bg-[#FAF7F2]",
  badgeLabel,
}: ProductCarouselSectionProps) {
  // Repeat items when < 8 so infinite loop stays smooth across 4 desktop columns
  const displayProducts = React.useMemo(() => {
    if (!products || products.length === 0) return [];
    if (products.length >= 8) return products;
    const repeated: ShopifyProduct[] = [];
    while (repeated.length < 8) {
      repeated.push(...products);
    }
    return repeated;
  }, [products]);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: displayProducts.length > 3,
      align: "start",
      slidesToScroll: 1,
    },
    [
      Autoplay({
        delay: 3500,
        stopOnInteraction: true,
        stopOnMouseEnter: true,
      }),
    ]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section
      id={id}
      className={`w-full py-10 sm:py-16 lg:py-20 scroll-mt-28 md:scroll-mt-32 ${sectionClassName}`}
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Header with Title, Controls, and View All */}
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            {subtitle && (
              <p className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1">
                {subtitle}
              </p>
            )}
            <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2E251F]">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={scrollPrev}
                disabled={!emblaApi}
                className="w-9 h-9 rounded-full border border-[#EAE1D6] bg-white flex items-center justify-center text-[#2E251F] hover:bg-[#F5EFE8] active:scale-95 transition-all shadow-2xs cursor-pointer disabled:opacity-40"
                aria-label={`Previous ${title}`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={scrollNext}
                disabled={!emblaApi}
                className="w-9 h-9 rounded-full border border-[#EAE1D6] bg-white flex items-center justify-center text-[#2E251F] hover:bg-[#F5EFE8] active:scale-95 transition-all shadow-2xs cursor-pointer disabled:opacity-40"
                aria-label={`Next ${title}`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            <Link
              href={viewAllHref}
              className="text-xs sm:text-sm font-medium text-[#845731] hover:text-[#6E4726] inline-flex items-center gap-1 transition-colors"
            >
              <span>View all</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>

        {/* Embla Carousel Viewport */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex touch-pan-y touch-pinch-zoom -ml-3 sm:-ml-5">
            {displayProducts.map((product, idx) => (
              <div
                key={`${product.id}-${idx}`}
                className="flex-[0_0_54%] sm:flex-[0_0_46%] md:flex-[0_0_33.333%] lg:flex-[0_0_25%] min-w-0 pl-3 sm:pl-5"
              >
                <ProductsCard
                  product={product}
                  badgeLabel={badgeLabel || product.tags?.[0] || title}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
