export const instant = false;

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;

  // call api for this category
  return (
    <main className="min-h-screen py-10 px-4 sm:px-8 bg-[#FAF7F2] text-[#2E251F]">
      <div className="max-w-[1280px] mx-auto">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold capitalize text-[#2E251F] mb-2">
          {category.replace(/-/g, " ")}
        </h1>
      </div>
    </main>
  );
}