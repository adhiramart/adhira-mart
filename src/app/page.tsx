import Link from "next/link";
import Image from "next/image";
import Hero from "../modules/components/home/Hero";
import ProductCarouselSection from "../modules/components/home/ProductCarouselSection";
import ProductsCard from "../modules/components/common/ProductsCard";
import { getProducts, getProductsByCollection } from "../lib/products";

const STORY_PILLARS = [
  {
    number: "01",
    title: "Artisan-Sourced",
    description: "Every maker is vetted for craft quality and ethical practices.",
  },
  {
    number: "02",
    title: "Protective Packaging",
    description: "Orders are carefully packed to arrive safely at your doorstep.",
  },
  {
    number: "03",
    title: "Carbon-Offset Delivery",
    description: "We offset 100% of shipping emissions on every order.",
  },
];

const TRUST_FEATURES = [
  {
    title: "Free Shipping",
    subtitle: "On orders over $100",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.75"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 7.5h10.5v7.5H3.75zM14.25 10.5h3.5l2.5 2.5v2h-6z"
        />
        <circle cx="7.5" cy="17.25" r="1.5" />
        <circle cx="17.25" cy="17.25" r="1.5" />
      </svg>
    ),
  },
  {
    title: "Quality Curated",
    subtitle: "Carefully selected goods",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.75"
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
    ),
  },
  {
    title: "7-Day Returns",
    subtitle: "Hassle-free, no questions",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.75"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.5 12a7.5 7.5 0 0113.2-4.8M19.5 12a7.5 7.5 0 01-13.2 4.8"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.25 7.5h3.75V3.75M9.75 16.5H6v3.75"
        />
      </svg>
    ),
  },
  {
    title: "Secure Checkout",
    subtitle: "100% safe & encrypted",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.75"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3.75l7.5 3v5.25c0 4.55-3.2 8.45-7.5 9.75-4.3-1.3-7.5-5.2-7.5-9.75V6.75l7.5-3z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.75 12.25l1.5 1.5 3.25-3.5"
        />
      </svg>
    ),
  },
];

export default async function HomePage() {
  const [allProducts, newArrivals, recommended] = await Promise.all([
    getProducts().catch(() => []),
    getProductsByCollection("new-arrivals").catch(() => []),
    getProductsByCollection("recommended-products").catch(() => []),
  ]);

  const trendingProducts =
    allProducts.length > 0
      ? allProducts.slice(0, 8)
      : recommended.length > 0
        ? recommended.slice(0, 8)
        : newArrivals.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2E251F]">
      {/* Full-Bleed Hero & Trust Strip */}
      <Hero />

      {/* Trending Right Now Section */}
      <section
        id="trending-now"
        className="w-full bg-[#EFE9DF] py-10 sm:py-16 lg:py-20 scroll-mt-28 md:scroll-mt-32"
      >
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-3 mb-6 sm:mb-10">
            <div>
              <p className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1">
                MOST LOVED
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2E251F]">
                Trending Right Now
              </h2>
            </div>

            <Link
              href="/collections/trending"
              className="text-xs sm:text-sm font-medium text-[#845731] hover:text-[#6E4726] inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Shop all</span>
              <span className="hidden sm:inline">trending</span>
              <span>&rarr;</span>
            </Link>
          </div>

          {trendingProducts.length === 0 ? (
            <div className="p-8 bg-white border border-[#EAE1D6] rounded-2xl text-center text-[#75695E] max-w-xl mx-auto">
              No products found in your Shopify admin. Add products in Shopify
              Admin to see them here.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {trendingProducts.map((product) => (
                <ProductsCard
                  key={product.id}
                  product={product}
                  badgeLabel={product.tags?.[0] || "Trending"}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals Carousel (shown when collection has items) */}
      <ProductCarouselSection
        id="new-arrivals"
        title="New Arrivals"
        subtitle="Fresh In Store"
        products={newArrivals}
        viewAllHref="/collections/new-arrivals"
        sectionClassName="bg-[#FAF7F2]"
        badgeLabel="New"
      />

      {/* Recommended Products Carousel (shown when collection has items) */}
      <ProductCarouselSection
        id="recommended-products"
        title="Recommended Products"
        subtitle="Curated Best Sellers"
        products={recommended}
        viewAllHref="/collections/recommended-products"
        sectionClassName="bg-[#EFE9DF]"
        badgeLabel="Best Seller"
      />

      {/* Our Story Section */}
      <section className="w-full bg-[#FAF7F2] py-12 sm:py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-16 items-center">
            {/* Left Image with Floating Stat Badge */}
            <div className="relative">
              <div className="relative w-full aspect-[4/3.2] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EDE5DB] shadow-[0_14px_34px_rgba(44,32,20,0.08)]">
                <Image
                  src="/assets/home/home-decor.webp"
                  alt="Warm earth-conscious home interior"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 560px"
                />
              </div>

              <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 bg-white/95 backdrop-blur-xs border border-[#EAE1D6] rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3.5 shadow-[0_10px_28px_rgba(44,32,20,0.1)]">
                <p className="font-editorial text-xl sm:text-3xl font-bold text-[#845731] leading-none">
                  100%
                </p>
                <p className="text-[10.5px] sm:text-[11px] font-medium text-[#75695E] mt-1">
                  Earth-Conscious Materials
                </p>
              </div>
            </div>

            {/* Right Story Content */}
            <div className="space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-2">
                  OUR STORY
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2E251F] leading-tight">
                  We believe objects should tell a story
                </h2>
              </div>

              <p className="text-sm sm:text-[15px] text-[#75695E] leading-relaxed">
                AdhiraMart was born from a love of slow living and conscious
                consumption. Every product is handpicked from independent
                artisans and small-batch makers who share our values &mdash;
                quality over quantity, nature over synthetics, and beauty that
                lasts.
              </p>

              <div className="space-y-4 pt-1">
                {STORY_PILLARS.map((pillar) => (
                  <div key={pillar.number} className="flex items-start gap-3.5">
                    <span className="w-8 h-8 rounded-full bg-[#EDE5DB] text-[#845731] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {pillar.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#2E251F]">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#75695E] mt-0.5">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href="/our-story"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-xs sm:text-sm font-medium px-6 py-3.5 sm:py-3 transition-colors shadow-xs"
                >
                  <span>Discover Our Story</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Quote Banner */}
      <section className="relative w-full h-[240px] sm:h-[340px] bg-[#3E2C1E] overflow-hidden flex items-center justify-center">
        <Image
          src="/assets/home/hero-lifestyle.webp"
          alt="Handcrafted ceramic workshop"
          fill
          className="object-cover opacity-35"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#2E2015]/60 via-[#3E2C1E]/55 to-[#2E2015]/75"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center space-y-3">
          <blockquote className="font-editorial italic font-bold text-white text-2xl sm:text-4xl lg:text-[42px] leading-snug">
            &ldquo;Buy less, choose well, make it last.&rdquo;
          </blockquote>
          <p className="text-xs sm:text-sm text-[#E2D5C7]">
            The AdhiraMart philosophy
          </p>
          <div className="pt-1">
            <Link
              href="/collections/all"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#DDA377] hover:text-white transition-colors"
            >
              <span>Shop Mindfully</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges Strip */}
      <section className="w-full bg-[#FAF7F2] py-8 sm:py-12">
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {TRUST_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="bg-white border border-[#EAE1D6] rounded-2xl px-3 py-3 sm:px-4 sm:py-3.5 flex items-center gap-2.5 sm:gap-3.5 shadow-[0_2px_8px_rgba(44,32,20,0.03)]"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F4ECE2] text-[#845731] flex items-center justify-center shrink-0">
                  {feature.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[11.5px] sm:text-[13px] font-bold text-[#2E251F] truncate">
                    {feature.title}
                  </h3>
                  <p className="text-[10.5px] sm:text-xs text-[#8E8377] line-clamp-1">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
