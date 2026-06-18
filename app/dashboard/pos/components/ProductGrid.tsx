"use client";

import {
  useState,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, X, Package, Tag, Layers } from "lucide-react";
import { fmtBDT } from "../utils/pos.utils";

// Redux imports
import { AppDispatch } from "@/lib/redux/store";
import {
  getPublicAllProduct,
  getPublicProductById,
  selectProducts,
  selectProductLoading,
  selectProductPagination,
} from "@/lib/redux/slices/productsSlice";
import {
  getPublicCategoryTree,
  selectCategoryTree,
  selectCategoryLoading,
} from "@/lib/redux/slices/categorySlice";

// POS Types
import type { IProduct, IVariant } from "../types/pos.types";
import type { ICategory } from "@/lib/redux/types/category.type";

// Type for the single product API response
interface ISingleProductResponse {
  product: {
    _id: string;
    company_id: string;
    category_id: unknown;
    name: string;
    slug: string;
    description: string | null;
    images: string[];
    sku: string;
    selling_price: number;
    buying_price: number;
    stock: number;
    low_stock_alert: number;
    has_variants: boolean;
    is_active: boolean;
    createdAt?: string;
    updatedAt?: string;
    display_price_min?: number;
    display_price_max?: number;
    total_stock?: number;
    variant_count?: number;
    has_discount?: boolean;
  };
  variants: Array<{
    _id: string;
    product_id: string;
    company_id: string;
    sku: string;
    attributes: Array<{ key: string; value: string }>;
    image: string | null;
    buying_price: number;
    selling_price: number;
    stock: number;
    low_stock_alert: number;
    is_active: boolean;
    discountType?: "flat" | "percentage" | null;
    discountValue?: number;
    createdAt?: string;
    updatedAt?: string;
  }>;
}

// ─── Helper to flatten category tree ─────────────────────────────────────────

interface FlatCategory {
  _id: string;
  name: string;
  parentId: string | null;
  depth: number;
}

const flattenCategoryTree = (
  categories: ICategory[],
  flatList: FlatCategory[] = [],
): FlatCategory[] => {
  for (const cat of categories) {
    flatList.push({
      _id: cat._id,
      name: cat.name,
      parentId: cat.parent_id ?? null,
      depth: cat.depth,
    });
    if (cat.children && cat.children.length > 0) {
      flattenCategoryTree(cat.children, flatList);
    }
  }
  return flatList;
};

// ─── Helper to calculate profit ───────────────────────────────────────────────

const calculateProfit = (sellingPrice: number, buyingPrice: number): number => {
  return Number((sellingPrice - buyingPrice).toFixed(2));
};

const calculateProfitMargin = (
  profit: number,
  sellingPrice: number,
): number => {
  if (sellingPrice === 0) return 0;
  return Number(((profit / sellingPrice) * 100).toFixed(2));
};

// ─── Component ────────────────────────────────────────────────────────────────

interface ProductGridProps {
  onProductClick: (product: IProduct) => void;
  refreshKey?: number; // ← increment from POSPage to trigger reload
}

export default function ProductGrid({ onProductClick, refreshKey }: ProductGridProps) {
  const dispatch = useDispatch<AppDispatch>();

  // Redux state
  const apiProducts = useSelector(selectProducts);
  const productsLoading = useSelector(selectProductLoading);
  const pagination = useSelector(selectProductPagination);
  const categoryTree = useSelector(selectCategoryTree);
  const categoriesLoading = useSelector(selectCategoryLoading);

  // Local state
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [search, setSearch] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize: number = 20;

  // Cache for fetched products with variants
  const [variantsCache, setVariantsCache] = useState<Map<string, IProduct>>(new Map());

  // ── Fetch categories on mount ───────────────────────────────────────────────
  useEffect(() => {
    dispatch(getPublicCategoryTree({}));
  }, [dispatch]);

  // ── Core fetch function ─────────────────────────────────────────────────────
  const fetchProducts = useCallback(() => {
    dispatch(
      getPublicAllProduct({
        page: currentPage,
        limit: pageSize,
        search: search || undefined,
        category_id: activeCategoryId || undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    );
  }, [dispatch, currentPage, search, activeCategoryId]);

  // ── Fetch when filters change ───────────────────────────────────────────────
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ── Fetch when refreshKey changes (triggered after sale) ───────────────────
  useEffect(() => {
    if (refreshKey === undefined || refreshKey === 0) return;
    setVariantsCache(new Map()); // clear stale variant cache
    fetchProducts();
  }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Debounce search ─────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage === 1) {
        fetchProducts();
      } else {
        setCurrentPage(1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search, fetchProducts, currentPage]);

  // ── Reset to page 1 when category changes ──────────────────────────────────
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategoryId]);

  // ── Build category tabs ───────────────────────────────────────────────────
  const categoryTabs = useMemo(() => {
    if (!categoryTree || categoryTree.length === 0) return [];
    const flatCategories = flattenCategoryTree(categoryTree);
    return flatCategories.sort((a, b) => {
      if (a.depth !== b.depth) return a.depth - b.depth;
      return a.name.localeCompare(b.name);
    });
  }, [categoryTree]);

  // ── Fetch full product with variants ────────────────────────────────────────
  const fetchProductWithVariants = useCallback(
    async (productId: string): Promise<IProduct | null> => {
      if (variantsCache.has(productId)) {
        return variantsCache.get(productId)!;
      }

      try {
        const result = await dispatch(getPublicProductById(productId)).unwrap();
        const response = result.data as unknown as ISingleProductResponse;

        if (response.product && response.variants) {
          const productProfit = calculateProfit(
            response.product.selling_price,
            response.product.buying_price,
          );
          const productProfitMargin = calculateProfitMargin(
            productProfit,
            response.product.selling_price,
          );

          const posProduct: IProduct = {
            _id: response.product._id,
            company_id: response.product.company_id,
            category_id: response.product.category_id as IProduct["category_id"],
            name: response.product.name,
            slug: response.product.slug,
            description: response.product.description,
            images: response.product.images,
            sku: response.product.sku,
            selling_price: response.product.selling_price,
            buying_price: response.product.buying_price,
            profit: productProfit,
            profit_margin: productProfitMargin,
            stock: response.product.stock,
            low_stock_alert: response.product.low_stock_alert,
            has_variants: response.product.has_variants,
            is_active: response.product.is_active,
            createdAt: response.product.createdAt,
            updatedAt: response.product.updatedAt,
            display_price_min: response.product.display_price_min ?? 0,
            display_price_max: response.product.display_price_max ?? 0,
            total_stock: response.product.total_stock ?? response.product.stock,
            variant_count: response.product.variant_count ?? response.variants.length,
            has_discount: response.product.has_discount ?? false,
            variants: response.variants.map((v) => {
              const variantProfit = calculateProfit(v.selling_price, v.buying_price);
              const variantProfitMargin = calculateProfitMargin(variantProfit, v.selling_price);
              return {
                _id: v._id,
                product_id: v.product_id,
                company_id: v.company_id,
                sku: v.sku,
                attributes: v.attributes,
                image: v.image,
                buying_price: v.buying_price,
                selling_price: v.selling_price,
                profit: variantProfit,
                profit_margin: variantProfitMargin,
                stock: v.stock,
                low_stock_alert: v.low_stock_alert,
                is_active: v.is_active,
                discountType: v.discountType || null,
                discountValue: v.discountValue || 0,
                createdAt: v.createdAt,
                updatedAt: v.updatedAt,
              };
            }),
          };

          setVariantsCache((prev) => new Map(prev).set(productId, posProduct));
          return posProduct;
        }

        return null;
      } catch (error) {
        console.error("Error fetching product with variants:", error);
        return null;
      }
    },
    [dispatch, variantsCache],
  );

  // ── Convert API product to POS product format ───────────────────────────────
  const convertToPOSProduct = useCallback(
    (apiProduct: (typeof apiProducts)[0]): IProduct => {
      const profit = calculateProfit(apiProduct.selling_price, apiProduct.buying_price);
      const profitMargin = calculateProfitMargin(profit, apiProduct.selling_price);

      const virtualVariant: IVariant = {
        _id: apiProduct._id,
        product_id: apiProduct._id,
        company_id: apiProduct.company_id,
        sku: apiProduct.sku,
        attributes: [],
        image: apiProduct.images?.[0] || null,
        buying_price: apiProduct.buying_price,
        selling_price: apiProduct.selling_price,
        profit: profit,
        profit_margin: profitMargin,
        stock: apiProduct.stock,
        low_stock_alert: apiProduct.low_stock_alert,
        is_active: apiProduct.is_active,
        discountType: null,
        discountValue: 0,
        createdAt: apiProduct.createdAt,
        updatedAt: apiProduct.updatedAt,
      };

      return {
        _id: apiProduct._id,
        company_id: apiProduct.company_id,
        category_id: apiProduct.category_id,
        name: apiProduct.name,
        slug: apiProduct.slug,
        description: apiProduct.description,
        images: apiProduct.images,
        sku: apiProduct.sku,
        selling_price: apiProduct.selling_price,
        buying_price: apiProduct.buying_price,
        profit: profit,
        profit_margin: profitMargin,
        stock: apiProduct.stock,
        low_stock_alert: apiProduct.low_stock_alert,
        has_variants: apiProduct.has_variants,
        is_active: apiProduct.is_active,
        createdAt: apiProduct.createdAt,
        updatedAt: apiProduct.updatedAt,
        display_price_min: apiProduct.display_price_min ?? 0,
        display_price_max: apiProduct.display_price_max ?? 0,
        total_stock: apiProduct.total_stock ?? apiProduct.stock,
        variant_count: apiProduct.variant_count ?? (apiProduct.has_variants ? 1 : 0),
        has_discount: apiProduct.has_discount ?? false,
        variants: [virtualVariant],
      };
    },
    [],
  );

  const posProducts = useMemo(() => {
    return apiProducts.map(convertToPOSProduct);
  }, [apiProducts, convertToPOSProduct]);

  // ── Handle product click ────────────────────────────────────────────────────
  const handleProductClick = async (product: IProduct): Promise<void> => {
    if (
      product.has_variants &&
      product.variants.length === 1 &&
      product.variants[0]._id === product._id
    ) {
      const fullProduct = await fetchProductWithVariants(product._id);
      if (fullProduct) {
        onProductClick(fullProduct);
        return;
      }
    }
    onProductClick(product);
  };

  // ── Display helpers ─────────────────────────────────────────────────────────
  const getDisplayPrice = (product: IProduct): string => {
    if (product.has_variants) {
      const minPrice = product.display_price_min;
      const maxPrice = product.display_price_max;
      if (minPrice === maxPrice) return fmtBDT(minPrice);
      return `${fmtBDT(minPrice)} - ${fmtBDT(maxPrice)}`;
    }
    return fmtBDT(product.selling_price);
  };

  const getStockStatus = (
    product: IProduct,
  ): { text: string; className: string; inStock: boolean } => {
    const totalStock = product.has_variants ? product.total_stock : product.stock;
    if (totalStock === 0) {
      return { text: "Out of Stock", className: "text-red-500", inStock: false };
    }
    if (totalStock <= product.low_stock_alert) {
      return { text: `Only ${totalStock} left`, className: "text-amber-500", inStock: true };
    }
    return { text: "In Stock", className: "text-green-600", inStock: true };
  };

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if ((productsLoading || categoriesLoading) && posProducts.length === 0) {
    return (
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <div className="bg-white border-b border-stone-200 px-4 py-3 shrink-0">
          <div className="h-10 bg-stone-100 rounded-xl animate-pulse"></div>
        </div>
        <div className="bg-white border-b border-stone-200 px-4 py-2 flex gap-2 overflow-x-auto shrink-0">
          {[1, 2, 3, 4, 5, 6].map((i: number) => (
            <div key={i} className="h-8 w-16 bg-stone-100 rounded-lg animate-pulse"></div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 content-start">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i: number) => (
            <div key={i} className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="h-24 bg-stone-100 animate-pulse"></div>
              <div className="p-2.5 space-y-2">
                <div className="h-3 bg-stone-100 rounded animate-pulse"></div>
                <div className="h-3 w-2/3 bg-stone-100 rounded animate-pulse"></div>
                <div className="h-4 w-1/2 bg-stone-100 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
      {/* Search bar */}
      <div className="bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 flex-1 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2">
          <Search size={15} className="text-stone-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or scan barcode…"
            className="bg-transparent outline-none text-sm text-stone-800 placeholder:text-stone-400 flex-1"
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <X size={14} className="text-stone-400" />
            </button>
          )}
        </div>
        <div className="text-xs text-stone-500 whitespace-nowrap shrink-0">
          {pagination?.total || 0} products
        </div>
      </div>

      {/* Category tabs */}
      <div className="bg-white border-b border-stone-200 px-4 py-2 flex gap-2 overflow-x-auto shrink-0">
        <button
          onClick={() => setActiveCategoryId(null)}
          className={`shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
            activeCategoryId === null
              ? "bg-stone-900 text-white"
              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          }`}
        >
          All
        </button>
        {categoryTabs.map((cat: FlatCategory) => (
          <button
            key={cat._id}
            onClick={() => setActiveCategoryId(cat._id)}
            className={`shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeCategoryId === cat._id
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product grid */}
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 content-start">
        {posProducts.map((product: IProduct) => {
          const displayPrice: string = getDisplayPrice(product);
          const stockStatus = getStockStatus(product);
          const hasDiscount: boolean = product.has_discount;
          const hasMultipleVariants: boolean = product.has_variants;
          const displayImage: string | null =
            product.images?.[0] || product.variants[0]?.image || null;

          return (
            <button
              key={product._id}
              onClick={() => stockStatus.inStock && handleProductClick(product)}
              disabled={!stockStatus.inStock}
              className={`bg-white border rounded-xl overflow-hidden text-left transition-all group ${
                !stockStatus.inStock
                  ? "border-stone-100 opacity-50 cursor-not-allowed"
                  : "border-stone-200 hover:border-stone-400 hover:shadow-sm cursor-pointer"
              }`}
            >
              <div className="h-24 bg-stone-50 flex items-center justify-center relative">
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package size={28} className="text-stone-300" />
                )}
                {!stockStatus.inStock && (
                  <div className="absolute inset-0 bg-stone-100/80 flex items-center justify-center">
                    <span className="text-xs text-stone-500 font-medium">Out of stock</span>
                  </div>
                )}
                {hasDiscount && stockStatus.inStock && (
                  <div className="absolute top-2 right-2 bg-rose-500 text-white text-xs px-1.5 py-0.5 rounded-md flex items-center gap-1">
                    <Tag size={9} /> Sale
                  </div>
                )}
                {hasMultipleVariants &&
                  stockStatus.inStock &&
                  (product.variant_count ?? 0) > 1 && (
                    <div className="absolute bottom-2 right-2 bg-stone-900/80 text-white text-xs px-1.5 py-0.5 rounded-md flex items-center gap-1 backdrop-blur-sm">
                      <Layers size={10} />
                      {product.variant_count} variants
                    </div>
                  )}
              </div>
              <div className="p-2.5">
                <p className="text-xs font-medium text-stone-900 leading-snug line-clamp-2 min-h-[32px]">
                  {product.name}
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  {product.category_id?.name || "Uncategorized"}
                </p>
                <p className="text-sm font-semibold text-stone-900 mt-1.5">{displayPrice}</p>
                <p className="text-xs text-stone-400 mt-0.5">
                  {hasMultipleVariants ? `${product.variant_count} variants` : product.sku}
                </p>
                <p className={`text-xs mt-1 ${stockStatus.className}`}>{stockStatus.text}</p>
              </div>
            </button>
          );
        })}

        {posProducts.length === 0 && !productsLoading && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-stone-400">
            <Package size={40} className="mb-3 text-stone-300" />
            <p className="text-sm">No products found</p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-2 text-xs text-stone-500 underline"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="col-span-full flex justify-center gap-2 py-4">
            <button
              onClick={() => setCurrentPage((p: number) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-xs border rounded-lg disabled:opacity-50 hover:bg-stone-100"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-xs text-stone-600">
              Page {currentPage} of {pagination.totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((p: number) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={currentPage === pagination.totalPages}
              className="px-3 py-1 text-xs border rounded-lg disabled:opacity-50 hover:bg-stone-100"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}