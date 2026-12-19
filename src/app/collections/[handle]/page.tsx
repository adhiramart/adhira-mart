import Link from "next/link";
import { redirect } from "next/navigation";
import { getProducts, getProductsByCollection } from "@/lib/products";
import ProductsCard from "@/modules/components/common/ProductsCard";

export const instant = false;

interface CollectionPageProps {
  params: Promise<{
    handle: string;
  }>;
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { handle } = await params;
  const collectionHandle = handle.replace(/\u2011/g, "-");
  if (collectionHandle !== handle) {
    redirect(`/collections/${collectionHandle}`);
  }
  const isAllCollection = collectionHandle.toLowerCase() === "all";

  const products = isAllCollection
    ? await getProducts().catch(() => [])
    : await getProductsByCollection(collectionHandle).catch(() => []);

  const displayTitle = isAllCollection
    ? "All Products"
    : `${collectionHandle.replace(/-/g, " ")} Collection`;

  return (
    <main className="min-h-screen py-8 sm:py-12 px-3.5 sm:px-6 lg:px-8 bg-[#FAF7F2] text-[#2E251F]">
      <div className="max-w-[1440px] mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#75695E] font-medium mb-4"
        >
          <Link href="/" className="hover:text-[#845731] transition-colors">
            Home
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#2E251F] font-semibold capitalize">
            {isAllCollection
              ? "All Products"
              : collectionHandle.replace(/-/g, " ")}
          </span>
        </nav>

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1.5">
          CURATED COLLECTION
        </p>
        <h1 className="font-editorial text-2xl sm:text-4xl font-bold capitalize text-[#2E251F] mb-2">
          {displayTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[#75695E] mb-8">
          Showing live products ({products.length})
        </p>

        {products.length === 0 ? (
          <div className="p-8 sm:p-12 bg-white border border-[#EAE1D6] rounded-3xl text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-editorial text-xl font-bold text-[#2E251F]">
              No products in this collection yet
            </h2>
            <p className="text-xs sm:text-sm text-[#75695E]">
              Explore our full catalog or return home to discover curated best sellers.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              {!isAllCollection && (
                <Link
                  href="/collections/all"
                  className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
                >
                  View All Products
                </Link>
              )}
              <Link
                href="/"
                className="min-h-[42px] inline-flex items-center justify-center rounded-full bg-[#EDE5DB] hover:bg-[#E3D8CB] text-[#2E251F] text-xs sm:text-sm font-medium px-6 py-2.5 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductsCard
                key={product.id}
                product={product}
                badgeLabel={
                  isAllCollection
                    ? undefined
                    : collectionHandle.replace(/-/g, " ")
                }
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
