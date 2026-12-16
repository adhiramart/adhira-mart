import Link from "next/link";
import { getProductsByCollection } from "@/lib/products";
import ProductsCard from "@/modules/components/common/ProductsCard";

export const instant = false;

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const formattedTitle = category.replace(/-/g, " ");
  const products = await getProductsByCollection(category).catch(() => []);

  return (
    <main className="min-h-screen py-8 sm:py-12 px-3.5 sm:px-6 lg:px-8 bg-[#FAF7F2] text-[#2E251F]">
      <div className="max-w-[1440px] mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#75695E] font-medium mb-5"
        >
          <Link href="/" className="hover:text-[#845731] transition-colors">
            Home
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#2E251F] font-semibold capitalize">
            {formattedTitle}
          </span>
        </nav>

        <h1 className="font-editorial text-2xl sm:text-4xl font-bold capitalize text-[#2E251F] mb-6">
          {formattedTitle}
        </h1>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductsCard
                key={product.id}
                product={product}
                badgeLabel={formattedTitle}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 sm:p-12 bg-white border border-[#EAE1D6] rounded-3xl max-w-2xl space-y-4">
            <p className="text-sm sm:text-base text-[#75695E] leading-relaxed">
              We&apos;re curating details for{" "}
              <span className="font-semibold text-[#2E251F] capitalize">
                {formattedTitle}
              </span>
              . In the meantime, browse our live handcrafted collections or reach
              out through our store channels.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                href="/collections/all"
                className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
              >
                Browse All Products &rarr;
              </Link>
              <Link
                href="/our-story"
                className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#EDE5DB] hover:bg-[#E3D8CB] text-[#2E251F] text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
              >
                Our Story
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
