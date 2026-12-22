import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getProducts, searchProducts } from "@/lib/products";
import ProductsCard from "@/modules/components/common/ProductsCard";

export const metadata: Metadata = {
  title: "Search | AdhiraMart",
  description:
    "Search curated home decor, personal care, kitchen, kids, and lifestyle products at AdhiraMart.",
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

const QUICK_CATEGORIES = [
  { label: "Home Decor", href: "/collections/home-decor" },
  { label: "Personal Care", href: "/collections/personal-care" },
  { label: "Kitchen & Dining", href: "/collections/kitchen-dining" },
  { label: "New Arrivals", href: "/collections/new-arrivals" },
];

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q || "").trim();

  const [results, suggested] = await Promise.all([
    query ? searchProducts(query) : Promise.resolve([]),
    getProducts().catch(() => []),
  ]);

  return (
    <>
      {/* Search Header & Inline Form */}
      <div className="mb-8 space-y-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1">
            STORE SEARCH
          </p>
          <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-[#2E251F]">
            {query ? `Results for “${query}”` : "Search our catalog"}
          </h1>
          {query && (
            <p className="text-xs sm:text-sm text-[#75695E] mt-1">
              {results.length} {results.length === 1 ? "product" : "products"} found
            </p>
          )}
        </div>

        <form
          action="/search"
          method="GET"
          className="max-w-xl h-11 bg-[#E7DFD5] rounded-full flex items-center pl-4 pr-1.5 gap-2"
        >
          <input
            type="search"
            enterKeyHint="search"
            name="q"
            defaultValue={query}
            placeholder="Search ceramics, skincare, home decor..."
            aria-label="Search products"
            className="w-full bg-transparent text-[#2E251F] placeholder:text-[#8E8377] text-base sm:text-sm outline-none border-none"
          />
          <button
            type="submit"
            className="min-h-[36px] px-4 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Results or Clean Fallback */}
      {!query ? (
        <div className="space-y-8">
          <div className="p-6 sm:p-8 bg-white border border-[#EAE1D6] rounded-2xl space-y-4">
            <p className="text-sm text-[#75695E]">
              Enter a keyword above, or jump straight into one of our collections:
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_CATEGORIES.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="bg-[#FAF7F2] hover:bg-[#EDE5DB] text-[#2E251F] border border-[#EAE1D6] rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          {suggested.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#2E251F]">
                Popular Right Now
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                {suggested.slice(0, 8).map((product) => (
                  <ProductsCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : results.length === 0 ? (
        <div className="space-y-10">
          <div className="p-8 sm:p-12 bg-white border border-[#EAE1D6] rounded-3xl text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#2E251F]">
              No matching products found
            </h2>
            <p className="text-xs sm:text-sm text-[#75695E] leading-relaxed">
              We couldn&apos;t find anything matching &ldquo;{query}&rdquo;. Try a broader
              term or explore our curated collections below.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/collections/all"
                className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
              >
                Browse All Products
              </Link>
              <Link
                href="/"
                className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#EDE5DB] hover:bg-[#E3D8CB] text-[#2E251F] text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>

          {suggested.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#2E251F]">
                You Might Also Like
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                {suggested.slice(0, 4).map((product) => (
                  <ProductsCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {results.map((product) => (
            <ProductsCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

function SearchSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-9 w-56 bg-[#EDE5DB] rounded-lg" />
      <div className="h-11 max-w-xl bg-[#E7DFD5] rounded-full" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 pt-2">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="aspect-[3/4] rounded-2xl bg-white border border-[#EAE1D6]"
          />
        ))}
      </div>
    </div>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2E251F] py-8 sm:py-12 px-3.5 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#75695E] font-medium mb-5"
        >
          <Link href="/" className="hover:text-[#845731] transition-colors">
            Home
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#2E251F] font-semibold">Search</span>
        </nav>

        <Suspense fallback={<SearchSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
