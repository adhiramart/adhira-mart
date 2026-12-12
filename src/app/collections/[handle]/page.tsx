import { getProductsByCollection } from "@/lib/products";
import ProductsCard from "@/modules/components/common/ProductsCard";
import { notFound } from "next/navigation";

export const instant = false;

interface CollectionPageProps {
  params: Promise<{
    handle: string;
  }>;
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { handle } = await params;
  const products = await getProductsByCollection(handle);

  if (!products) {
    notFound();
  }

  return (
    <main className="min-h-screen py-10 sm:py-12 px-4 sm:px-6 lg:px-10 bg-[#FAF7F2] text-[#2E251F]">
      <div className="max-w-[1280px] mx-auto">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1.5">
          CURATED COLLECTION
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold capitalize text-[#2E251F] mb-2">
          {handle.replace(/-/g, " ")} Collection
        </h1>
        <p className="text-sm text-[#75695E] mb-8">
          Showing live products from the Shopify collection ({products.length})
        </p>

        {products.length === 0 ? (
          <div className="p-8 bg-white border border-[#EAE1D6] rounded-2xl text-[#75695E] text-center">
            No products found in this collection. Add items to this collection in your Shopify Admin.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductsCard
                key={product.id}
                product={product}
                badgeLabel={handle.replace(/-/g, " ")}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}