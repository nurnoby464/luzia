// components/ProductCarouselSection.tsx (updated)
"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiBarChart2, FiHeart, FiSearch } from "react-icons/fi";
import { useProductsByCategory } from "@/lib/hooks/useProductsByCategory";
import type { IProduct } from "@/lib/redux/types/product.type";

interface ProductCarouselSectionProps {
  keyword: string;
  title: string;
  cardsPerView?: number;
  id?: string;
}

// Helper functions (same as yours)
const formatPrice = (price: number): string =>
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

const getStockStatus = (product: IProduct) => {
  const totalStock = product.has_variants
    ? (product.total_stock ?? product.stock)
    : product.stock;

  if (totalStock === 0)
    return { text: "Out of Stock", className: "text-red-500" };
  if (totalStock <= product.low_stock_alert)
    return { text: `Only ${totalStock} left`, className: "text-amber-500" };
  return { text: "In Stock", className: "text-green-600" };
};

const hasStock = (product: IProduct): boolean =>
  product.has_variants
    ? (product.total_stock ?? product.stock) > 0
    : product.stock > 0;

const hasMultiplePrices = (product: IProduct): boolean =>
  product.has_variants &&
  (product.display_price_min ?? 0) !== (product.display_price_max ?? 0);

// Loading Skeleton Component
function CarouselSkeleton({ cardsPerView }: { cardsPerView: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
      {Array.from({ length: cardsPerView }).map((_, i) => (
        <div key={i} className="flex flex-col border border-[#f0efea] animate-pulse">
          <div className="h-[370px] bg-gray-200" />
          <div className="px-4 pt-2 pb-4 flex flex-col gap-2">
            <div className="h-4 w-3/4 bg-gray-200 rounded" />
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Product Card Component (extracted for performance)
const ProductCard = React.memo(({ product, isHovered, onHover }: { 
  product: IProduct; 
  isHovered: boolean;
  onHover: (id: string | null) => void;
}) => {
  const productImage = product.images?.[0] ??
    `https://placehold.co/400x500/f7f3ee/8b7355?text=${encodeURIComponent(product.name)}`;
  const hoverImage = product.images?.[1] ?? productImage;
  const stockStatus = getStockStatus(product);
  const inStock = hasStock(product);
  const multiplePrices = hasMultiplePrices(product);
  const categoryName = typeof product.category_id === "object" ? product.category_id?.name : "";

  return (
    <Link href={`/product/${product._id}`}>
      <div
        className="group bg-white transition-all duration-200 ease-in-out overflow-hidden border border-[#f0efea] shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-[0_20px_30px_-12px_rgba(0,0,0,0.08)] hover:border-[#e6dfd4] flex-shrink-0"
        onMouseEnter={() => onHover(product._id)}
        onMouseLeave={() => onHover(null)}
      >
        {/* Image section - same as your code */}
        <div className="bg-[#faf9f6] border-b border-[#f2efe8] flex justify-center items-center overflow-hidden relative h-[370px]">
          <div className="relative w-full h-full">
            <Image
              src={isHovered ? hoverImage : productImage}
              alt={product.name}
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized={productImage.includes("placehold.co")}
              className="object-cover transition-all duration-700 ease-in-out"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  `https://placehold.co/400x500/f7f3ee/8b7355?text=${encodeURIComponent(product.name)}`;
              }}
            />
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-300" />

            {product.has_variants && (product.variant_count ?? 0) > 0 && (
              <div className="absolute top-2 left-2 bg-[#387b36]/80 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">
                {product.variant_count} variants
              </div>
            )}

            {product.has_discount && (
              <div className="absolute top-2 right-2 bg-[#f25274] text-white text-[10px] px-2 py-1 rounded-full">
                Sale
              </div>
            )}

            <div className="absolute top-2 right-2 flex flex-col gap-2 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-in-out">
              <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                <FiHeart />
              </button>
              <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                <FiSearch />
              </button>
              <button className="w-9 h-9 bg-white text-[#387b36] flex items-center justify-center shadow-md hover:bg-[#f5f5f5] transition">
                <FiBarChart2 />
              </button>
            </div>

            {inStock && (
              <div className="absolute m-1 bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out">
                <button className="w-full py-3 bg-[#387b36] text-white text-[0.85rem] font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#f25274] transition-colors duration-200">
                  <span>+</span>
                  <span>Select options</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info section */}
        <div className="px-4 pt-2 pb-1 bg-white">
          <div className="text-[1rem] font-semibold text-[#2c2b28] tracking-[-0.2px] flex justify-between items-baseline flex-wrap">
            {product.name}
            <span className="text-[0.7rem] font-light text-[#8b7a6b] bg-[#f6f3ef] px-2 py-0.5 rounded-full mt-1 tracking-wide">
              {categoryName || "Product"}
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <div className="flex flex-col">
              <div className="text-[1rem] font-normal text-[#2f2e2a] tracking-[-0.3px]">
                ৳{getDisplayPrice(product)}
              </div>
              {multiplePrices && (
                <div className="text-[0.65rem] text-gray-400">starting from</div>
              )}
            </div>
            <div className="text-[0.7rem] flex items-center gap-1.5">
              <span className="text-[10px]">⭐</span>
              <span className={stockStatus.className}>{stockStatus.text}</span>
            </div>
          </div>
          {product.has_variants && (product.variant_count ?? 0) > 1 && (
            <div className="text-[0.6rem] text-gray-400 mt-1">
              {product.variant_count} colors/sizes available
            </div>
          )}
        </div>
      </div>
    </Link>
  );
});

ProductCard.displayName = 'ProductCard';

// Main Component
export default function ProductCarouselSection({
  keyword,
  title,
  cardsPerView = 5,
  id,
}: ProductCarouselSectionProps) {
  const { products, loading, error, hasMore, loadMore, totalProducts } = 
    useProductsByCategory(keyword, 20); // Fetch 20 at a time
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Calculate visible products (chunked locally)
  const visibleProducts = useMemo(() => {
    return products.slice(currentIndex, currentIndex + cardsPerView);
  }, [products, currentIndex, cardsPerView]);
  
  const maxIndex = Math.max(0, products.length - cardsPerView);
  const isNearEnd = currentIndex + cardsPerView * 2 >= products.length; // 2 chunks remaining
  
  // Auto-load more when near the end
  useEffect(() => {
    if (isNearEnd && hasMore && !loading && !isLoadingMore && products.length > 0) {
      const loadMoreData = async () => {
        setIsLoadingMore(true);
        await loadMore();
        setIsLoadingMore(false);
      };
      loadMoreData();
    }
  }, [isNearEnd, hasMore, loading, isLoadingMore, products.length, loadMore]);

  const scrollToIndex = useCallback((index: number) => {
    if (scrollRef.current) {
      const card = scrollRef.current.children[0] as HTMLElement;
      const cardWidth = card?.clientWidth || 0;
      scrollRef.current.scrollTo({
        left: index * (cardWidth + 8),
        behavior: "smooth",
      });
    }
  }, []);

  const handlePrev = useCallback(() => {
    const next = Math.max(0, currentIndex - 1);
    setCurrentIndex(next);
    scrollToIndex(next);
  }, [currentIndex, scrollToIndex]);

  const handleNext = useCallback(() => {
    const next = Math.min(maxIndex, currentIndex + 1);
    setCurrentIndex(next);
    scrollToIndex(next);
  }, [currentIndex, maxIndex, scrollToIndex]);

  // Reset index when products change
  useEffect(() => {
    setCurrentIndex(0);
  }, [products.length]);

  // Loading state
  if (loading && products.length === 0) {
    return (
      <div id={id} className="w-full mx-auto bg-white overflow-hidden">
        <div className="p-8 md:py-6">
          <div className="flex justify-between items-center mb-8 pt-6">
            <div className="h-8 w-64 bg-gray-200 animate-pulse rounded" />
          </div>
          <CarouselSkeleton cardsPerView={cardsPerView} />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div id={id} className="w-full bg-white py-8 text-center min-h-[500px] flex items-center justify-center">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return null;
  }

  return (
    <div
      id={id}
      className="w-full mx-auto bg-white shadow-[0_20px_35px_-12px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden"
    >
      <div className="p-8 md:py-6">
        {/* Title with product count */}
        <div className="flex justify-between items-center mb-8 pt-6">
          <h2 className="text-[1.9rem] md:text-[1.6rem] font-extralight tracking-[-0.02em] text-[#387b36] border-l-[5px] border-l-[#f25274] pl-4 leading-tight">
            {title}
          </h2>
          {!loading && totalProducts > 0 && (
            <span className="text-sm text-gray-400">
              {totalProducts} products
            </span>
          )}
        </div>

        {/* Carousel */}
        <div className="relative mb-10">
          {/* Navigation buttons */}
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            style={{ left: "-20px" }}
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
              currentIndex === 0
                ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                : "bg-white text-[#4a3b2c] hover:bg-[#fefcf9] border border-[#e1d9d0] hover:border-[#c9b69e] hover:text-[#2c241c] hover:shadow-xl"
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex >= maxIndex}
            style={{ right: "-20px" }}
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
              currentIndex >= maxIndex
                ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50"
                : "bg-white text-[#4a3b2c] hover:bg-[#fefcf9] border border-[#e1d9d0] hover:border-[#c9b69e] hover:text-[#2c241c] hover:shadow-xl"
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Products Grid */}
          <div
            ref={scrollRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2 overflow-x-auto scroll-smooth"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {visibleProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isHovered={hoveredId === product._id}
                onHover={setHoveredId}
              />
            ))}
            
            {/* Loading indicator for next batch */}
            {isLoadingMore && (
              <div className="col-span-full text-center py-4">
                <div className="inline-flex items-center gap-2 text-gray-400 text-sm">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Loading more products...
                </div>
              </div>
            )}
          </div>

          {/* Dots Pagination */}
          {maxIndex > 0 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: Math.min(maxIndex + 1, 10) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx);
                    scrollToIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    currentIndex === idx
                      ? "w-6 bg-[#f25274]"
                      : "w-2 bg-[#f7d5d6] hover:bg-[#f7b4b6]"
                  }`}
                />
              ))}
              {maxIndex + 1 > 10 && (
                <span className="text-xs text-gray-400 ml-2">
                  +{maxIndex + 1 - 10} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}