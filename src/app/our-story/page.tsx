import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Our Story | AdhiraMart",
  description:
    "Discover how AdhiraMart curates artisan-crafted, earth-conscious objects for slow living and thoughtful homes.",
};

const PILLARS = [
  {
    number: "01",
    title: "Artisan-Sourced",
    description:
      "Every maker and studio is carefully vetted for authentic craftsmanship, fair wages, and ethical production practices.",
  },
  {
    number: "02",
    title: "Plastic-Free Packaging",
    description:
      "All orders ship in biodegradable, recyclable, and compostable materials designed to protect both your goods and the planet.",
  },
  {
    number: "03",
    title: "Carbon-Offset Delivery",
    description:
      "We offset 100% of shipping emissions on every order so conscious shopping never costs the earth.",
  },
];

const HIGHLIGHTS = [
  { value: "100%", label: "Earth-Conscious Materials" },
  { value: "Small-Batch", label: "Independent Makers & Studios" },
  { value: "7-Day", label: "Hassle-Free Easy Returns" },
];

export default function OurStoryPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#2E251F]">
      {/* Top Hero Split */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-12 sm:pb-20">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#75695E] font-medium mb-6 sm:mb-8"
        >
          <Link href="/" className="hover:text-[#845731] transition-colors">
            Home
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#2E251F] font-semibold">Our Story</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div className="space-y-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6E4B] font-semibold">
              OUR STORY
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#2E251F] leading-[1.08]">
              We believe objects should tell a story
            </h1>
            <p className="text-sm sm:text-base text-[#75695E] leading-relaxed">
              AdhiraMart was born from a love of slow living and conscious
              consumption. Every product in our catalog is handpicked from
              independent artisans and small-batch makers who share our values
              &mdash; quality over quantity, nature over synthetics, and beauty
              that lasts across seasons.
            </p>
            <p className="text-sm sm:text-base text-[#75695E] leading-relaxed">
              From hand-thrown ceramics and botanical skincare to warm home
              accents, we partner directly with workshops that honor traditional
              techniques while embracing sustainable materials.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link
                href="/collections/all"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-sm font-medium px-7 py-3 transition-colors shadow-xs"
              >
                <span>Explore Collections</span>
                <span>&rarr;</span>
              </Link>
              <Link
                href="/collections/trending"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EDE5DB] hover:bg-[#E3D8CB] text-[#2E251F] text-sm font-medium px-7 py-3 transition-colors"
              >
                <span>Shop Trending Picks</span>
              </Link>
            </div>
          </div>

          {/* Lifestyle Image Card */}
          <div className="relative">
            <div className="relative w-full aspect-[4/3.2] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EDE5DB] shadow-[0_14px_34px_rgba(44,32,20,0.08)]">
              <Image
                src="/assets/home/home-decor.jpg"
                alt="Curated artisan home decor sanctuary"
                fill
                priority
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
        </div>
      </section>

      {/* Three Core Pillars */}
      <section className="w-full bg-[#EFE9DF] py-12 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-xl mb-8 sm:mb-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1.5">
              HOW WE CURATE
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2E251F]">
              Three promises behind every parcel
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-white border border-[#EAE1D6] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(44,32,20,0.04)] space-y-3"
              >
                <span className="w-9 h-9 rounded-full bg-[#EDE5DB] text-[#845731] text-xs font-bold inline-flex items-center justify-center">
                  {pillar.number}
                </span>
                <h3 className="font-editorial text-lg font-bold text-[#2E251F]">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#75695E] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights & Philosophy */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20">
        <div className="bg-white border border-[#EAE1D6] rounded-3xl p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center shadow-[0_4px_20px_rgba(44,32,20,0.04)]">
          <div className="space-y-4">
            <blockquote className="font-editorial italic text-2xl sm:text-3xl font-bold text-[#2E251F] leading-snug">
              &ldquo;Buy less, choose well, make it last.&rdquo;
            </blockquote>
            <p className="text-sm sm:text-[15px] text-[#75695E] leading-relaxed">
              Whether it is a stoneware bowl shaped on a wheel or botanical oil
              bottled in glass, every piece is chosen to bring quiet warmth and
              lasting utility into your everyday rituals.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-4 border-t border-[#EAE1D6]">
              {HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <p className="font-editorial text-lg sm:text-2xl font-bold text-[#845731]">
                    {item.value}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#75695E] mt-0.5 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#EDE5DB]">
            <Image
              src="/assets/home/hero-lifestyle.jpg"
              alt="Thoughtful living with AdhiraMart"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 440px"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
