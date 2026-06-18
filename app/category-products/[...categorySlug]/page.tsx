"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { GetPublicAllProductAPI } from "@/lib/redux/services/productService";
import { GetPublicAllCategoryAPI } from "@/lib/redux/services/categoryService";
import type { IProduct } from "@/lib/redux/types/product.type";
import type { ICategory } from "@/lib/redux/types/category.type";

// ─── Types ────────────────────────────────────────────────────────────────────

type Params = { categorySlug: string[] };
type PageProps = { params: Promise<Params> };

type SortOption =
  | "createdAt_desc"
  | "createdAt_asc"
  | "price_asc"
  | "price_desc";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatLabel = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

const getDisplayPrice = (product: IProduct): string => {
  if (
    product.has_variants &&
    product.display_price_min != null &&
    product.display_price_max != null
  ) {
    if (product.display_price_min === product.display_price_max) {
      return formatPrice(product.display_price_min);
    }
    return `${formatPrice(product.display_price_min)} – ${formatPrice(product.display_price_max)}`;
  }
  return formatPrice(product.selling_price);
};

// ─── Grid Icon ────────────────────────────────────────────────────────────────

function GridIcon({ cols }: { cols: number }) {
  const count = Math.min(cols, 4);
  const size = 3;
  const gap = 1;
  const total = count * size + (count - 1) * gap;
  return (
    <svg
      width={total + 2}
      height={total + 2}
      viewBox={`0 0 ${total + 2} ${total + 2}`}
    >
      {Array.from({ length: count }).map((_, col) =>
        Array.from({ length: count }).map((_, row) => (
          <rect
            key={`${col}-${row}`}
            x={1 + col * (size + gap)}
            y={1 + row * (size + gap)}
            width={size}
            height={size}
            fill="currentColor"
          />
        )),
      )}
    </svg>
  );
}

// ─── Product Card Skeleton ────────────────────────────────────────────────────

function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-gray-200 aspect-3/4 mb-3 rounded" />
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-1/3" />
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────



// ─── Main Page Content ────────────────────────────────────────────────────────

function CategoryPageContent({ categorySlug }: { categorySlug: string[] | undefined }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("id");

  const [products, setProducts] = useState<IProduct[]>([]);
  const [subCategories, setSubCategories] = useState<ICategory[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingTabs, setLoadingTabs] = useState(true);
  const [total, setTotal] = useState(0);

  const [sortBy, setSortBy] = useState<SortOption>("createdAt_desc");
  const [showCount, setShowCount] = useState(20);
  const [gridCols, setGridCols] = useState(5);
  const [page, setPage] = useState(1);

  // current slug is last segment
  const currentSlug = categorySlug?.[categorySlug.length - 1];

  // ── Breadcrumb segments ─────────────────────────────────────────────────────
  const breadcrumbs = (categorySlug ?? []).map((seg, idx) => ({
    label: formatLabel(seg),
    href: `/category-products/${categorySlug?.slice(0, idx + 1).join("/")}`,
    isLast: idx === (categorySlug?.length ?? 0) - 1,
  }));

  // ── Fetch products ──────────────────────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    if (!categoryId) return;
    try {
      setLoadingProducts(true);
      const [sortField, sortDir] = sortBy.split("_") as [string, string];
      const res = await GetPublicAllProductAPI({
        category_id: categoryId,
        limit: showCount,
        page,
        sortBy: sortField === "price" ? "selling_price" : sortField,
        sortOrder: sortDir,
      });
      setProducts(res?.data ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch {
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, [categoryId, sortBy, showCount, page]);

  // ── Fetch subcategory tabs ──────────────────────────────────────────────────
  const fetchSubCategories = useCallback(async () => {
    if (!categoryId) return;
    try {
      setLoadingTabs(true);
      const res = await GetPublicAllCategoryAPI({
        parent_id: categoryId,
        is_active: true,
        limit: 50,
      });
      setSubCategories(res?.data ?? []);
    } catch {
      setSubCategories([]);
    } finally {
      setLoadingTabs(false);
    }
  }, [categoryId]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchSubCategories();
  }, [fetchSubCategories]);

  // reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [sortBy, showCount, categoryId]);

  if (!categorySlug || categorySlug.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Category not found.</p>
      </div>
    );
  }

  const gridColsMap: Record<number, string> = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
  };

  // ── Tab click ───────────────────────────────────────────────────────────────
  const handleTabClick = (subCat: ICategory) => {
    // build route: current slugs + subCat slug
    const newSlugs = [...categorySlug, subCat.slug];
    router.push(`/category-products/${newSlugs.join("/")}?id=${subCat._id}`);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-sm text-gray-800 pt-24">
      {/* Breadcrumb */}
      <div className="px-6 py-3 text-xs text-gray-500 flex items-center gap-1 flex-wrap">
        <Link href="/" className="hover:underline cursor-pointer">
          Home
        </Link>
        {breadcrumbs.map((crumb) => (
          <span key={crumb.href} className="flex items-center gap-1">
            <span className="text-gray-400">›</span>
            {crumb.isLast ? (
              <span className="uppercase font-medium text-gray-700">
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="hover:underline uppercase">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </div>

      {/* Page Title */}
      <div className="px-6 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-wide uppercase text-gray-900">
            {formatLabel(currentSlug ?? "")}
          </h1>
          {!loadingProducts && (
            <p className="text-xs text-gray-400 mt-1">
              {total} product{total !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </div>

      {/* Subcategory Tabs — only if children exist */}
      {!loadingTabs && subCategories.length > 0 && (
        <div className="px-6 border-b border-gray-200 mb-0">
          <div className="flex flex-wrap gap-x-1 gap-y-1">
            {/* All tab */}
            <button
              onClick={() => {
                /* already on parent */
              }}
              className="px-3 py-2 text-xs uppercase tracking-wide transition whitespace-nowrap border border-gray-800 bg-white font-semibold text-gray-900"
            >
              All {formatLabel(currentSlug ?? "")}
            </button>
            {subCategories.map((sub) => (
              <button
                key={sub._id}
                onClick={() => handleTabClick(sub)}
                className="px-3 py-2 text-xs uppercase tracking-wide transition whitespace-nowrap text-gray-600 hover:text-gray-900 border border-transparent hover:border-gray-300"
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="px-6 py-3 flex items-center justify-between border-b border-gray-100">
        {/* Grid View Icons */}
        <div className="flex items-center gap-1.5">
          {[2, 3, 4, 5, 6].map((cols) => (
            <button
              key={cols}
              onClick={() => setGridCols(cols)}
              className={`p-1 rounded transition ${
                gridCols === cols
                  ? "text-gray-900"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              title={`${cols} columns`}
            >
              <GridIcon cols={cols} />
            </button>
          ))}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <span className="font-medium">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border-0 text-xs text-gray-800 font-semibold focus:outline-none cursor-pointer bg-transparent"
            >
              <option value="createdAt_desc">Latest</option>
              <option value="createdAt_asc">Oldest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-gray-600">
            <span className="font-medium">Show</span>
            <select
              value={showCount}
              onChange={(e) => setShowCount(Number(e.target.value))}
              className="border-0 text-xs text-gray-800 font-semibold focus:outline-none cursor-pointer bg-transparent"
            >
              <option value={20}>20</option>
              <option value={40}>40</option>
              <option value={60}>60</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div
        className={`px-6 py-6 grid gap-6 ${gridColsMap[gridCols] ?? "grid-cols-5"}`}
      >
        {loadingProducts ? (
          Array.from({ length: showCount > 10 ? 10 : showCount }).map(
            (_, i) => <ProductCardSkeleton key={i} />,
          )
        ) : products.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <p className="text-gray-400 text-sm">
              No products found in this category.
            </p>
            <Link
              href="/"
              className="text-[#387b36] text-sm underline mt-2 inline-block"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          products.map((product,index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))
        )}
      </div>

      {/* Pagination */}
      {!loadingProducts && total > showCount && (
        <div className="px-6 pb-12 flex justify-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 text-xs border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-xs text-gray-600">
            Page {page} of {Math.ceil(total / showCount)}
          </span>
          <button
            disabled={page >= Math.ceil(total / showCount)}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 text-xs border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Page({ params }: PageProps) {
  const resolvedParams = use(params);
  const categorySlug = resolvedParams.categorySlug;
  console.log(categorySlug);
  console.log(resolvedParams);
  
  if (!resolvedParams?.categorySlug) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Category not found.</p>
      </div>
    );
  }
  return <CategoryPageContent categorySlug={resolvedParams.categorySlug} />;
}

export function ProductCard({ product,index }: { product: IProduct,index:number }) {
  const [hovered, setHovered] = useState(false);
  const primaryImage = product.images?.[0];
  const hoverImage = product.images?.[1] ?? primaryImage;
  const hasImage = !!primaryImage;
  return (
    <Link href={`/product/${product._id}`}>
      <div
        className="group cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image */}
        <div className="relative overflow-hidden bg-[#f5f0ea] aspect-[3/4] mb-3">
          {hasImage ? (
            <Image
              src={hovered && hoverImage ? hoverImage : primaryImage}
              alt={product.name}
              fill
              loading="eager" 
              sizes="(max-width: 768px) 50vw, 20vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <span className="text-gray-400 text-sm">No image</span>
            </div>
          )}

          {/* Discount badge */}
          {product.has_discount && (
            <span className="absolute top-2 left-2 bg-[#f25274] text-white text-[10px] px-2 py-1 rounded-full">
              Sale
            </span>
          )}

          {/* Variant badge */}
          {product.has_variants && (product.variant_count ?? 0) > 0 && (
            <span className="absolute top-2 right-2 bg-[#387b36]/80 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">
              {product.variant_count} variants
            </span>
          )}
        </div>

        {/* Info */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
            {product.name}
          </h3>
          <p className="text-sm text-gray-700 mb-2">
            ৳{getDisplayPrice(product)}
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wide">
            SKU&nbsp;&nbsp;{product.sku}
          </p>
        </div>
      </div>
    </Link>
  );
}