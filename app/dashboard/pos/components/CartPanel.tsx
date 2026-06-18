"use client";

import { ShoppingCart, Trash2, X, Plus, Minus, Package } from "lucide-react";
import type { ICartItem } from "../types/pos.types";
import { fmtBDT, attrLabel } from "../utils/pos.utils";
import Image from "next/image";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CartPanelProps {
  cart: ICartItem[];
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CartPanel({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartPanelProps) {
  const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
  console.log(cart)

  return (
    <>
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-stone-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingCart size={15} className="text-stone-500" />
          <span className="text-sm font-medium text-stone-800">Cart</span>
          {cart.length > 0 && (
            <span className="bg-stone-900 text-white text-xs px-2 py-0.5 rounded-full">
              {totalQty}
            </span>
          )}
        </div>
        {cart.length > 0 && (
          <button
            onClick={onClearCart}
            className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1"
          >
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-stone-300 gap-2">
            <ShoppingCart size={36} />
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs text-stone-300">Click a product to add</p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartId}
              className="bg-stone-50 border border-stone-100 rounded-xl p-3 flex gap-2.5 items-start"
            >
              {/* Thumbnail */}
              <div className="w-9 h-9 bg-white border border-stone-200 rounded-lg flex items-center justify-center shrink-0">
                {item.image ? (
                  <Image
                  loading="lazy"
                  width={150} height={150}
                    src={item.image}
                    alt={item.productName}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Package size={15} className="text-stone-300" />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-stone-900 leading-tight truncate">
                  {item.productName}
                </p>
                <p className="text-xs text-stone-400 mt-0.5">{attrLabel(item.attributes)}</p>

                {/* Qty controls + price */}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onUpdateQty(item.cartId, -1)}
                      className="w-6 h-6 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:border-stone-400 transition-colors"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="text-xs font-semibold w-5 text-center text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQty(item.cartId, 1)}
                      disabled={item.quantity >=item.stock}
                      className="w-6 h-6 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:border-stone-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-stone-200"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-stone-900">{fmtBDT(item.subtotal)}</p>
                    {item.discount_amount > 0 && (
                      <p className="text-xs text-emerald-600">-{fmtBDT(item.discount_amount)}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Remove */}
              <button
                onClick={() => onRemoveItem(item.cartId)}
                className="text-stone-300 hover:text-red-400 transition-colors mt-0.5"
              >
                <X size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}