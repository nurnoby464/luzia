"use client";

import { use } from "react";
import { useProductsByCategory } from "@/lib/hooks/useProductsByCategory";
import { ChevronRight, Home, Loader2, PackageSearch } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "../category-products/[...categorySlug]/page";

interface Props {
  params: Promise<{ categorySlug: string[] }>;
}

export default function CategoryProductPage({ params }: Props) {
  // Unwrap params (Next.js 15 async params)
  const { categorySlug } = use(params);

  // Last segment is the deepest category → use as keyword
  // e.g. /category-product/men/shirts/polo → keyword = "polo"
  const keyword = categorySlug[categorySlug.length - 1];

  // Build breadcrumb from slug array
  // e.g. ["men", "shirts", "polo"] → Men > Shirts > Polo
  const breadcrumbs = categorySlug.map((slug, index) => ({
    label: slug.replace(/-/g, " "),
    href: `/category-product/${categorySlug.slice(0, index + 1).join("/")}`,
    isLast: index === categorySlug.length - 1,
  }));

  const { products, loading, error, hasMore, loadMore, totalProducts } =
    useProductsByCategory(keyword);

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3">
          <nav
            className="flex items-center gap-1.5 text-xs text-gray-500"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="flex items-center gap-1 hover:text-gray-800 transition-colors"
            >
              <Home size={12} />
              <span>Home</span>
            </Link>

            {breadcrumbs.map((crumb) => (
              <div key={crumb.href} className="flex items-center gap-1.5">
                <ChevronRight size={12} className="text-gray-300" />
                {crumb.isLast ? (
                  <span className="text-gray-800 font-medium capitalize">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="capitalize hover:text-gray-800 transition-colors"
                  >
                    {crumb.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
        <div className="flex items-end justify-between mb-6 md:mb-10">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 capitalize">
              {keyword.replace(/-/g, " ")}
            </h1>
            {!loading && (
              <p className="text-sm text-gray-400 mt-1">
                {totalProducts} product{totalProducts !== 1 ? "s" : ""} found
              </p>
            )}
          </div>
        </div>

        {/* States */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <PackageSearch className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <PackageSearch className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-gray-800 font-medium">No products found</p>
            <p className="text-gray-400 text-sm mt-1">
              Try browsing another category
            </p>
            <Link
              href="/"
              className="mt-4 text-sm text-[#387b36] hover:underline"
            >
              Back to home
            </Link>
          </div>
        )}

        {!loading && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {products.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                />
              ))}
            </div>

            {/* Load more */}
            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={loadMore}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 hover:border-gray-400 hover:text-gray-900 transition-all duration-200"
                >
                  <Loader2 size={14} className="animate-spin opacity-0 hidden" />
                  Load more
                </button>
              </div>
            )}

            {!hasMore && products.length > 0 && (
              <p className="text-center text-xs text-gray-300 mt-10">
                All products loaded
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-3" />
      <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/2 mb-2" />
      <div className="h-2 bg-gray-100 rounded w-1/3" />
    </div>
  );
}