"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

interface HeroSlide {
  id: string;
  badge: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  note: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "home-decor",
    badge: "HOME DECOR",
    titleLine1: "Bring Nature",
    titleLine2: "Indoors",
    subtitle:
      "Earthy textures, warm tones and artisan craftsmanship — curated for your home sanctuary.",
    ctaLabel: "Explore Home Decor",
    ctaHref: "/collections/home-decor",
    note: "New arrivals every week",
    image: "/assets/home/home-decor-banner.jpg",
    imageAlt: "Cozy textured pillows, woven basket, and wooden coffee table in a warm living space",
    objectPosition: "object-[50%_55%]",
  },
  {
    id: "womens-edit",
    badge: "WOMEN'S EDIT",
    titleLine1: "Tailored Ease,",
    titleLine2: "Every Season",
    subtitle:
      "Breathable silhouettes and timeless layers crafted for effortless everyday dressing.",
    ctaLabel: "Explore Women's Edit",
    ctaHref: "/collections/women",
    note: "Curated wardrobe staples",
    image: "/assets/home/women.jpg",
    imageAlt: "Woman wearing a tailored camel blazer and cream trousers",
    objectPosition: "object-[50%_14%]",
  },
  {
    id: "new-arrivals",
    badge: "NEW ARRIVALS",
    titleLine1: "Made for",
    titleLine2: "Slow Living",
    subtitle:
      "Thoughtful pieces for shared mornings, cozy corners and unhurried moments at home.",
    ctaLabel: "Shop New Arrivals",
    ctaHref: "/collections/new-arrivals",
    note: "Updated weekly",
    image: "/assets/home/hero-lifestyle.jpg",
    imageAlt: "Mother and daughter relaxing together on a textured sofa",
    objectPosition: "object-[60%_22%]",
  },
  {
    id: "kids-collection",
    badge: "KIDS & FAMILY",
    titleLine1: "Gentle Goods",
    titleLine2: "for Little Ones",
    subtitle:
      "Soft organic cottons and comforting keepsakes designed to grow through every milestone.",
    ctaLabel: "Explore Kids",
    ctaHref: "/collections/kids",
    note: "Soft everyday essentials",
    image: "/assets/home/kids.jpg",
    imageAlt: "Smiling child holding a soft plush teddy bear",
    objectPosition: "object-[50%_15%]",
  },
];

const TRUST_STRIP_ITEMS = [
  "Secure Shopify Checkout",
  "Free Delivery Over $100",
  "7-Day Easy Returns",
  "24/7 Support",
];

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerReducedMotionSnapshot() {
  return false;
}

export default function Hero() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  const [selectedIndex, setSelectedIndex] = useState(0);

  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: 3000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        playOnInit: !prefersReducedMotion,
      }),
    [prefersReducedMotion]
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      duration: prefersReducedMotion ? 0 : 28,
    },
    [autoplayPlugin]
  );

  useEffect(() => {
    if (!emblaApi) return;

    const handleSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", handleSelect);
    emblaApi.on("reInit", handleSelect);

    return () => {
      emblaApi.off("select", handleSelect);
      emblaApi.off("reInit", handleSelect);
    };
  }, [emblaApi]);

  const pauseAutoplay = useCallback(() => {
    emblaApi?.plugins()?.autoplay?.stop();
  }, [emblaApi]);

  const resumeAutoplay = useCallback(() => {
    if (prefersReducedMotion) return;
    emblaApi?.plugins()?.autoplay?.play();
  }, [emblaApi, prefersReducedMotion]);

  const scrollPrev = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
    if (!prefersReducedMotion) {
      emblaApi.plugins()?.autoplay?.reset();
    }
  }, [emblaApi, prefersReducedMotion]);

  const scrollNext = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
    if (!prefersReducedMotion) {
      emblaApi.plugins()?.autoplay?.reset();
    }
  }, [emblaApi, prefersReducedMotion]);

  const scrollToSlide = useCallback(
    (index: number) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
      if (!prefersReducedMotion) {
        emblaApi.plugins()?.autoplay?.reset();
      }
    },
    [emblaApi, prefersReducedMotion]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollNext();
    }
  };

  const handleScrollDown = () => {
    const nextSection = document.getElementById("trending-now");
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="relative w-full overflow-hidden" aria-label="Hero Showcase">
      {/* Full-Bleed Slideshow Banner */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured Collections"
        onKeyDown={handleKeyDown}
        onMouseEnter={pauseAutoplay}
        onMouseLeave={resumeAutoplay}
        onTouchStart={pauseAutoplay}
        onTouchEnd={resumeAutoplay}
        onFocusCapture={pauseAutoplay}
        onBlurCapture={resumeAutoplay}
        className="relative w-full bg-[#2A1F17] select-none"
      >
        <div ref={emblaRef} className="overflow-hidden w-full touch-pan-y">
          <div className="flex">
            {HERO_SLIDES.map((slide, index) => {
              const HeadingTag = index === 0 ? "h1" : "h2";
              const isActive = index === selectedIndex;

              return (
                <div
                  key={slide.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${HERO_SLIDES.length}: ${slide.titleLine1} ${slide.titleLine2}`}
                  className="relative flex-[0_0_100%] min-w-0 min-h-[440px] sm:min-h-[520px] lg:min-h-[570px] flex items-end sm:items-center overflow-hidden"
                >
                  {/* Full-Bleed Slide Photography with Tailored Focal Point */}
                  <Image
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    priority={index === 0}
                    quality={95}
                    sizes="100vw"
                    className={`object-cover ${slide.objectPosition} transition-transform duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
                      isActive && !prefersReducedMotion
                        ? "scale-[1.03]"
                        : "scale-100"
                    }`}
                  />

                  {/* Subtle Directional Scrims for Crisp Readability */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1A120C]/90 via-[#1D140E]/45 to-[#1A120C]/15 sm:bg-gradient-to-r sm:from-[#1D140E]/82 sm:via-[#241A13]/48 sm:to-transparent"
                  />

                  {/* Slide Copy Overlay */}
                  <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-16 pb-16 sm:py-16">
                    <div className="max-w-lg space-y-3.5 sm:space-y-4">
                      <span className="inline-block rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                        {slide.badge}
                      </span>

                      <HeadingTag className="font-editorial text-[36px] sm:text-5xl lg:text-[58px] font-bold text-white leading-[1.06] tracking-[-0.02em]">
                        {slide.titleLine1}
                        <br />
                        {slide.titleLine2}
                      </HeadingTag>

                      <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
                        {slide.subtitle}
                      </p>

                      <div className="pt-1.5 flex flex-wrap items-center gap-4 sm:gap-5">
                        <Link
                          href={slide.ctaHref}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#845731] hover:bg-[#6E4726] active:scale-[0.98] px-5 py-2.5 text-sm font-semibold text-white transition-all shadow-sm group"
                        >
                          <span>{slide.ctaLabel}</span>
                          <span className="transition-transform duration-200 group-hover:translate-x-1">
                            &rarr;
                          </span>
                        </Link>

                        <span className="text-xs text-white/80 font-normal">
                          {slide.note}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Subtle Prev / Next Controls */}
        <button
          type="button"
          onClick={scrollPrev}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/55 border border-white/20 text-white items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/70"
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
          aria-label="Next slide"
          className="hidden md:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/55 border border-white/20 text-white items-center justify-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/70"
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

        {/* Bottom-Left Pagination Dots (clear of centered SCROLL cue) */}
        <div
          className="absolute bottom-4 sm:bottom-5 left-5 sm:left-8 lg:left-14 z-20 flex items-center gap-2"
          aria-label="Slide pagination"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === selectedIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Go to slide ${idx + 1}: ${slide.badge}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/80 ${
                  isActive
                    ? "w-6 bg-[#E5AD80]"
                    : "w-2 bg-white/45 hover:bg-white/75"
                }`}
              />
            );
          })}
        </div>

        {/* Bottom-Center Scroll Cue */}
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="Scroll down to products"
          className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <span className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.24em]">
            SCROLL
          </span>
          <span className="w-px h-3.5 sm:h-4 bg-white/60" aria-hidden="true" />
        </button>
      </div>

      {/* Warm Chestnut Brown Trust Strip Directly Below Banner */}
      <div className="w-full bg-[#7C5230] text-[#F4EAE0] border-t border-[#8E6442]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3 grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-x-6 lg:gap-x-12 gap-y-2">
          {TRUST_STRIP_ITEMS.map((item) => (
            <div
              key={item}
              className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap"
            >
              <svg
                className="w-3.5 h-3.5 text-[#DFC4AA] shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.5 6.5c-4.5 0-8.5 2.3-10.4 6.1-.8 1.6-1.1 3.4-.9 5.2 1.8.2 3.6-.1 5.2-.9 3.8-1.9 6.1-5.9 6.1-10.4z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.2 17.8L12.5 11.5"
                />
              </svg>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
