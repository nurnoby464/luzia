// lib/hooks/useProductsByCategory.ts
import { useState, useEffect, useCallback, useRef } from "react";
import { GetPublicCategoryTreeAPI } from "@/lib/redux/services/categoryService";
import { GetPublicAllProductAPI } from "@/lib/redux/services/productService";
import type { IProduct } from "@/lib/redux/types/product.type";

interface UseProductsByCategoryResult {
  products: IProduct[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  reset: () => void;
  totalProducts: number;
}

export function useProductsByCategory(
  keyword: string,
  limit: number = 20 // Fetch 20 at a time from backend
): UseProductsByCategoryResult {
  const [allProducts, setAllProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  
  const isLoadingMoreRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Step 1: Get category ID from keyword
  const fetchCategoryId = useCallback(async () => {
    if (!keyword.trim()) return null;
    
    try {
      const categoryRes = await GetPublicCategoryTreeAPI(keyword);
      const categoryTree = categoryRes?.data;
      if (!categoryTree || categoryTree.length === 0) return null;
      return categoryTree[0]._id;
    } catch {
      return null;
    }
  }, [keyword]);

  // Step 2: Fetch products from backend
  const fetchProducts = useCallback(async (page: number, append = false) => {
    if (!categoryId) return [];
    
    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      const controller = new AbortController();
      abortControllerRef.current = controller;
      
      const response = await GetPublicAllProductAPI({
        category_id: categoryId,
        page,
        limit,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      
      if (controller.signal.aborted) return [];
      
      const newProducts = response?.data ?? [];
      const total = response?.pagination?.total ?? 0;
      const hasMoreProducts = newProducts.length === limit && (page * limit) < total;
      
      setHasMore(hasMoreProducts);
      
      if (append) {
        setAllProducts(prev => [...prev, ...newProducts]);
      } else {
        setAllProducts(newProducts);
      }
      
      return newProducts;
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        throw err;
      }
      return [];
    }
  }, [categoryId, limit]);

  // Load more products (called when user clicks next)
  const loadMore = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore || !categoryId) return;
    
    isLoadingMoreRef.current = true;
    const nextPage = currentPage + 1;
    
    await fetchProducts(nextPage, true);
    setCurrentPage(nextPage);
    isLoadingMoreRef.current = false;
  }, [hasMore, categoryId, currentPage, fetchProducts]);

  // Reset and reload everything
  const reset = useCallback(async () => {
    setAllProducts([]);
    setCurrentPage(1);
    setHasMore(true);
    setError(null);
    setLoading(true);
    
    const catId = await fetchCategoryId();
    setCategoryId(catId);
    
    if (catId) {
      await fetchProducts(1, false);
    } else {
      setAllProducts([]);
      setHasMore(false);
    }
    
    setLoading(false);
  }, [fetchCategoryId, fetchProducts]);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    
    const init = async () => {
      if (!keyword.trim()) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        const catId = await fetchCategoryId();
        if (cancelled) return;
        
        if (!catId) {
          setAllProducts([]);
          setHasMore(false);
          setLoading(false);
          return;
        }
        
        setCategoryId(catId);
        const products = await fetchProducts(1, false);
        
        if (!cancelled) {
          setAllProducts(products);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load products");
          setLoading(false);
        }
      }
    };
    
    init();
    
    return () => {
      cancelled = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [keyword, fetchCategoryId, fetchProducts]);

  return {
    products: allProducts, // All fetched products (20, 40, 60...)
    loading,
    error,
    hasMore,
    loadMore,
    reset,
    totalProducts: allProducts.length,
  };
}