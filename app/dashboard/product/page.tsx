"use client";
import { useDebounce } from "@/lib/healper/useDebounce";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  editProductApi,
  getAllProductVariant,
  selectProductFetching,
  selectProductLoading,
  selectProductSubmitting,
  selectProductVariant,
  selectProductVariantPagination,
} from "@/lib/redux/slices/productsSlice";
import {
  EditProductPayload,
  IProductVariantData,
} from "@/lib/redux/types/product.type";
import {
  StatSkeleton,
  TableSkeleton,
} from "@/lib/shared/loader/Skeletonloaders";
import Pagination from "@/lib/shared/Pagination";
import { ShoppingCart } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { BuyItemModal } from "./components/BuyItemModal";
import { UpdateStockPayload } from "@/lib/redux/types/purchase.type";
import { updateStock } from "@/lib/redux/slices/purchaseSlice";
import { EditProductModal } from "./components/EditProductModal";

const LOW_STOCK_THRESHOLD = 5;

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 0 }).format(price);

type FilterType = "all" | "lowStock" | "outOfStock" | "reminderStock";

export default function Page() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [editProduct, setEditProduct] = useState<IProductVariantData | null>(
    null,
  );
  const [newSellingPrice, setNewSellingPrice] = useState<string>("");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<IProductVariantData | null>(null);

  const dispatch = useAppDispatch();
  const productVariant = useAppSelector(selectProductVariant);
  const pagination = useAppSelector(selectProductVariantPagination);

  // loading = true only on first mount (no data yet)
  // isFetching = true on every dispatch (filter / search / page changes)
  const loading = useAppSelector(selectProductLoading);
  const isFetching = useAppSelector(selectProductFetching);
  const updating = useAppSelector(selectProductSubmitting);

  const debounceSearch = useDebounce({ value: searchQuery, delay: 500 });

  const loadAllProductVariant = useCallback(async () => {
    await dispatch(
      getAllProductVariant({
        page,
        limit: 10,
        stock: activeFilter === "all" ? undefined : activeFilter,
        search: debounceSearch,
      }),
    );
  }, [dispatch, page, activeFilter, debounceSearch]);

  useEffect(() => {
    loadAllProductVariant();
  }, [loadAllProductVariant]);

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleEditOpen = (product: IProductVariantData) => {
    setEditProduct(product);
    setNewSellingPrice(String(product.selling_price));
  };

  const handleBuyItem = (product: IProductVariantData) => {
    setSelectedProduct(product);
    setShowBuyModal(true);
  };

  const handleBuyConfirm = useCallback(
    async (purchaseData: UpdateStockPayload) => {
      // Keep modal open while updating so the spinner is visible inside it
      const result = await dispatch(updateStock(purchaseData));
      if (updateStock.fulfilled.match(result)) {
        setShowBuyModal(false);
        await loadAllProductVariant();
      }
    },
    [dispatch, loadAllProductVariant],
  );

  const handleEditSave = async (payload: EditProductPayload) => {
    if (!editProduct || updating) return;
    const parsed = parseInt(newSellingPrice.replace(/\D/g, ""), 10);
    if (isNaN(parsed) || parsed <= 0) return;
    // TODO: dispatch your edit/update-price thunk here
    const res = await dispatch(editProductApi(payload));
    if (editProductApi.fulfilled.match(res)) {
      await loadAllProductVariant();
    }
    setEditProduct(null);
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const getStockBadge = (stock: number, remind: number) => {
    if (stock === 0)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 whitespace-nowrap">
          Out of Stock
        </span>
      );
    if (stock <= remind)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 whitespace-nowrap">
          Critical
        </span>
      );
    if (stock <= LOW_STOCK_THRESHOLD)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 whitespace-nowrap">
          Low
        </span>
      );
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 whitespace-nowrap">
        In Stock
      </span>
    );
  };

  const statButtons = [
    {
      key: "all" as FilterType,
      label: "Total Products",
      value: productVariant?.totalProduct ?? 0,
      activeClass: "bg-[#4318FF] text-white shadow-lg shadow-[#4318FF]/30",
      inactiveClass:
        "bg-white text-[#4318FF] border border-[#4318FF]/20 hover:bg-[#4318FF]/5",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"
          />
        </svg>
      ),
    },
    {
      key: "lowStock" as FilterType,
      label: "Low Stock",
      value: productVariant?.lowStock ?? 0,
      activeClass: "bg-[#FFB547] text-white shadow-lg shadow-[#FFB547]/30",
      inactiveClass:
        "bg-white text-[#FFB547] border border-[#FFB547]/20 hover:bg-[#FFB547]/5",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
      ),
    },
    {
      key: "outOfStock" as FilterType,
      label: "Out of Stock",
      value: productVariant?.outOfStock ?? 0,
      activeClass: "bg-[#EE5D50] text-white shadow-lg shadow-[#EE5D50]/30",
      inactiveClass:
        "bg-white text-[#EE5D50] border border-[#EE5D50]/20 hover:bg-[#EE5D50]/5",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 715.636 5.636m12.728 12.728L5.636 5.636"
          />
        </svg>
      ),
    },
    {
      key: "reminderStock" as FilterType,
      label: "Reminder Stock",
      value: productVariant?.reminderStock ?? 0,
      activeClass: "bg-[#05CD99] text-white shadow-lg shadow-[#05CD99]/30",
      inactiveClass:
        "bg-white text-[#05CD99] border border-[#05CD99]/20 hover:bg-[#05CD99]/5",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
      ),
    },
  ];

  // ─── First-mount full-page skeleton ──────────────────────────────────────────
  if (loading)
    return (
      <>
        <StatSkeleton />
        <TableSkeleton rows={5} />
      </>
    );

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F7FE] p-3 sm:p-6 font-[system-ui]">
      {/* Header */}
      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-[#1B2559] tracking-tight">
          Product Management
        </h1>
        <p className="text-xs sm:text-sm text-[#A3AED0] mt-1">
          Monitor and manage your inventory
        </p>
      </div>

      {/* Stat Buttons — always visible; counts update when isFetching resolves */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-5">
        {statButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setActiveFilter(btn.key)}
            disabled={isFetching}
            className={`rounded-2xl p-2 px-3 sm:px-4 text-left transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              activeFilter === btn.key ? btn.activeClass : btn.inactiveClass
            }`}
          >
            <div className="flex justify-between items-center gap-2">
              <div className="text-2xl sm:text-3xl font-bold leading-none">
                {btn.value}
              </div>
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  activeFilter === btn.key ? "bg-white/20" : "bg-current/10"
                }`}
              >
                {btn.icon}
              </div>
            </div>
            <div
              className={`text-xs font-medium mt-1.5 ${
                activeFilter === btn.key ? "text-white/80" : "text-[#A3AED0]"
              }`}
            >
              {btn.label}
            </div>
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="mb-4 sm:mb-5">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-[#A3AED0]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"
              />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, color, size, price..."
            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-white border-2 border-transparent focus:border-[#4318FF]/30 focus:outline-none text-sm text-[#1B2559] placeholder-[#A3AED0] shadow-sm transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#A3AED0] hover:text-[#1B2559] transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#F4F7FE] flex items-center justify-between">
          <h2 className="font-semibold text-[#1B2559] text-sm sm:text-base flex items-center gap-2">
            {statButtons.find((b) => b.key === activeFilter)?.label ??
              "All Products"}
            <span className="text-xs font-normal text-[#A3AED0]">
              ({productVariant?.products?.length} items)
            </span>
            {/* Inline spinner shown when re-fetching — keeps header stable */}
            {isFetching && (
              <span className="inline-block w-3.5 h-3.5 border-2 border-[#4318FF]/30 border-t-[#4318FF] rounded-full animate-spin" />
            )}
          </h2>
          {searchQuery && (
            <span className="text-xs text-[#4318FF] font-medium bg-[#4318FF]/10 px-2.5 py-1 rounded-full">
              {`"${searchQuery}"`}
            </span>
          )}
        </div>

        {/*
         * isFetching → replace the table body with a TableSkeleton.
         * The card shell, header, search, and stat buttons stay mounted —
         * no layout shift, no flash.
         */}
        {isFetching ? (
          <TableSkeleton rows={5} />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F4F7FE]">
                    {[
                      "Name",
                      "Color",
                      "Size",
                      "Stock",
                      "Alert Stock",
                      "Purchase Price",
                      "Selling Price",
                      "Buy",
                      "Edit",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-3 text-left text-xs font-semibold text-[#A3AED0] uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F7FE]">
                  {productVariant?.products?.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-6 py-12 text-center text-[#A3AED0]"
                      >
                        {searchQuery
                          ? `No products found for "${searchQuery}".`
                          : "No products found in this category."}
                      </td>
                    </tr>
                  ) : (
                    productVariant?.products?.map((product) => (
                      <tr
                        key={product._id}
                        className="hover:bg-[#F4F7FE]/60 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-[#1B2559]">
                            {product.productName}
                          </p>
                          <p className="text-xs text-[#A3AED0]">{product.sku}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full border border-gray-200 shrink-0"
                              style={{
                                backgroundColor: product.color
                                  .toLowerCase()
                                  .replace(" ", ""),
                              }}
                            />
                            <span className="text-[#2D3748]">
                              {product.color}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#2D3748]">
                          {product.size}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#1B2559]">
                              {product.stock}
                            </span>
                            {getStockBadge(
                              product.stock,
                              product.low_stock_alert,
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#2D3748]">
                          {product.low_stock_alert}
                        </td>
                        <td className="px-6 py-4 text-[#2D3748]">
                          {formatPrice(product.buying_price)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-[#1B2559]">
                          {formatPrice(product.selling_price)}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleBuyItem(product)}
                            disabled={updating}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4318FF]/10 text-[#4318FF] text-xs font-semibold hover:bg-[#4318FF] hover:text-white transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ShoppingCart size={13} />
                            Buy
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleEditOpen(product)}
                            disabled={updating}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4318FF]/10 text-[#4318FF] text-xs font-semibold hover:bg-[#4318FF] hover:text-white transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="sm:hidden divide-y divide-[#F4F7FE]">
              {productVariant?.products?.length === 0 ? (
                <div className="py-12 text-center text-[#A3AED0] text-sm">
                  {searchQuery
                    ? `No products found for "${searchQuery}".`
                    : "No products found in this category."}
                </div>
              ) : (
                productVariant?.products?.map((product) => (
                  <div key={product._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#1B2559] text-sm leading-tight">
                        {product.productName}
                      </p>
                      <button
                        onClick={() => handleEditOpen(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4318FF]/10 text-[#4318FF] text-xs font-semibold hover:bg-[#4318FF] hover:text-white transition-all duration-150 cursor-pointer shrink-0"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-[#A3AED0] mb-0.5">Color</p>
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-2.5 h-2.5 rounded-full border border-gray-200 shrink-0"
                            style={{
                              backgroundColor: product.color
                                .toLowerCase()
                                .replace(" ", ""),
                            }}
                          />
                          <span className="text-[#2D3748] truncate">
                            {product.color}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[#A3AED0] mb-0.5">Size</p>
                        <p className="text-[#2D3748] font-medium">
                          {product.size}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#A3AED0] mb-0.5">Stock</p>
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className="font-semibold text-[#1B2559]">
                            {product.stock}
                          </span>
                          {getStockBadge(
                            product.stock,
                            product.low_stock_alert,
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#F4F7FE] rounded-xl px-3 py-2">
                        <p className="text-[#A3AED0] mb-0.5">Purchase Price</p>
                        <p className="font-semibold text-[#1B2559]">
                          {formatPrice(product.buying_price)}
                        </p>
                      </div>
                      <div className="bg-[#F4F7FE] rounded-xl px-3 py-2">
                        <p className="text-[#A3AED0] mb-0.5">Selling Price</p>
                        <p className="font-semibold text-[#1B2559]">
                          {formatPrice(product.selling_price)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleBuyItem(product)}
                      disabled={updating}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#4318FF]/10 text-[#4318FF] text-xs font-semibold hover:bg-[#4318FF] hover:text-white transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={13} />
                      Buy Item
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      <div className="mt-2">
        <Pagination
          totalPages={pagination?.totalPages ?? 0}
          page={page}
          setPage={setPage}
        />
      </div>

      {editProduct && (
        <EditProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          submitting={updating}
          onSave={(payload) => {
            handleEditSave(payload); // adjust to your existing handler
          }}
        />
      )}

      {/* Edit Modal */}
      {/* {editProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md overflow-hidden">
            <div className="flex justify-center pt-3 pb-1 sm:hidden">
              <div className="w-10 h-1 rounded-full bg-[#E0E5F2]" />
            </div>
            <div className="px-5 sm:px-6 py-3 border-b border-[#F4F7FE] flex items-center justify-between">
              <div>
                <p className="text-base sm:text-lg font-bold text-[#275348]">
                  {editProduct.productName}
                </p>
                <h3 className="text-[#1B2559] text-xs">Edit Selling Price</h3>
              </div>
              <button
                onClick={() => !updating && setEditProduct(null)}
                disabled={updating}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#b7c5ee] hover:bg-[#F4F7FE] hover:text-[#1B2559] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-5 sm:px-6 py-4 sm:py-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Color", value: editProduct.color },
                  { label: "Size", value: editProduct.size },
                  { label: "Stock", value: String(editProduct.stock) },
                  { label: "Purchase Price", value: formatPrice(editProduct.buying_price) },
                ].map((field) => (
                  <div key={field.label} className="bg-[#F4F7FE] rounded-xl px-3 sm:px-4 py-2.5 sm:py-3">
                    <p className="text-xs text-[#7a89b4] mb-0.5">{field.label}</p>
                    <p className="font-semibold text-[#1B2559] text-xs sm:text-sm truncate">{field.value}</p>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1B2559] mb-2">
                  Selling Price <span className="text-[#4318FF]">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={Number(newSellingPrice.replace(/\D/g, "") || 0).toLocaleString("id-ID")}
                  onChange={(e) => setNewSellingPrice(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E5F2] focus:border-[#49b49a] focus:outline-none text-[#1B2559] font-semibold text-sm transition-colors"
                  placeholder="0"
                />
              </div>
            </div>
            <div className="px-5 sm:px-6 py-4 bg-[#F4F7FE] flex gap-3">
              <button
                onClick={() => setEditProduct(null)}
                disabled={updating}
                className="flex-1 py-3 sm:py-2.5 rounded-xl border-2 border-[#E0E5F2] text-[#A3AED0] font-semibold text-sm hover:border-[#A3AED0] hover:text-[#1B2559] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                disabled={updating}
                className="flex-1 py-3 sm:py-2.5 rounded-xl bg-[#275348] text-white font-semibold text-sm hover:bg-[#307765] transition-all shadow-lg shadow-[#4318FF]/30 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {updating ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </div>
        </div>
      )} */}

      {showBuyModal && selectedProduct && (
        <BuyItemModal
          product={selectedProduct}
          onClose={() => !updating && setShowBuyModal(false)}
          onConfirm={handleBuyConfirm}
          isSubmitting={updating}
        />
      )}
    </div>
  );
}
