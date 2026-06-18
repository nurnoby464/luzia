"use client";

import { X } from "lucide-react";
import type { IProduct, IVariant } from "../types/pos.types";
import { calcDiscount, fmtBDT, attrLabel } from "../utils/pos.utils";

// ─── Props ────────────────────────────────────────────────────────────────────

interface VariantPickerProps {
  product: IProduct;
  onSelect: (variant: IVariant) => void;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function VariantPicker({ product, onSelect, onClose }: VariantPickerProps) {
  // Guard clause: if no variants, show message
  if (!product.variants || product.variants.length === 0) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
            <div>
              <p className="text-sm font-semibold text-stone-900">{product.name}</p>
              <p className="text-xs text-stone-400 mt-0.5">No variants available</p>
            </div>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-600 p-1 rounded-lg hover:bg-stone-100"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-6 text-center text-stone-400">
            <p className="text-sm">This product has no active variants</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <div>
            <p className="text-sm font-semibold text-stone-900">{product.name}</p>
            <p className="text-xs text-stone-400 mt-0.5">Select a variant</p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-lg hover:bg-stone-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Variant list */}
        <div className="p-4 space-y-2 max-h-72 overflow-y-auto">
          {product.variants.map((variant) => {
            const outOfStock = variant.stock === 0;
            const discAmt = variant.discountType ? calcDiscount(variant, 1) : 0;
            const finalPrice = variant.selling_price - discAmt;

            return (
              <button
                key={variant._id}
                onClick={() => !outOfStock && onSelect(variant)}
                disabled={outOfStock}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${
                  outOfStock
                    ? "border-stone-100 bg-stone-50 opacity-50 cursor-not-allowed"
                    : "border-stone-200 hover:border-stone-900 hover:bg-stone-50 cursor-pointer"
                }`}
              >
                <div className="flex-1 min-w-0">
                  {/* Attribute label */}
                  <p className="text-sm font-medium text-stone-900">
                    {variant.attributes && variant.attributes.length > 0 
                      ? attrLabel(variant.attributes)
                      : "Default"}
                  </p>
                  <p className="text-xs text-stone-400 font-mono mt-0.5 truncate">{variant.sku}</p>
                  {outOfStock && (
                    <p className="text-xs text-red-500 mt-0.5">Out of stock</p>
                  )}
                  {!outOfStock && variant.stock > 0 && variant.stock <= variant.low_stock_alert && (
                    <p className="text-xs text-amber-500 mt-0.5">Low stock: {variant.stock} left</p>
                  )}
                </div>
                <div className="text-right ml-3 flex-shrink-0">
                  <p className="text-sm font-semibold text-stone-900">{fmtBDT(finalPrice)}</p>
                  {discAmt > 0 && (
                    <p className="text-xs text-stone-400 line-through">
                      {fmtBDT(variant.selling_price)}
                    </p>
                  )}
                  {discAmt > 0 && variant.discountType === "percentage" && (
                    <p className="text-xs text-emerald-600 mt-0.5">
                      {variant.discountValue}% OFF
                    </p>
                  )}
                  {discAmt > 0 && variant.discountType === "flat" && (
                    <p className="text-xs text-emerald-600 mt-0.5">
                      ৳{variant.discountValue} OFF
                    </p>
                  )}
                  <p className="text-xs text-stone-400 mt-0.5">Stock: {variant.stock}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}