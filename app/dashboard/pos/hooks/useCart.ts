// useCart.ts

"use client";

import { useState, useCallback } from "react";
import type { ICartItem, IProduct, IVariant } from "../types/pos.types";
import { calcDiscount } from "../utils/pos.utils";

export function useCart() {
  const [cart, setCart] = useState<ICartItem[]>([]);

  const addToCart = useCallback((product: IProduct, variant: IVariant) => {
    const cartId = variant._id;
    const discAmt = calcDiscount(variant, 1);

    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === cartId);
      if (existing) {
        return prev.map((i) =>
          i.cartId === cartId
            ? {
                ...i,
                quantity: i.quantity + 1,
                discount_amount: calcDiscount(variant, i.quantity + 1),
                subtotal:
                  variant.selling_price * (i.quantity + 1) -
                  calcDiscount(variant, i.quantity + 1),
              }
            : i,
        );
      }
      return [
        ...prev,
        {
          cartId,
          productId: product._id,
          variantId: variant._id,
          productName: product.name,
          sku: variant.sku,
          stock:variant.stock,
          attributes: variant.attributes || [],
          image: variant.image || product.images?.[0] || null,
          sellingPrice: variant.selling_price,
          discountType: variant.discountType,
          discountValue: variant.discountValue,
          discount_amount: discAmt,
          quantity: 1,
          subtotal: variant.selling_price - discAmt,
        },
      ];
    });
  }, []);

  const updateQty = useCallback((cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.cartId !== cartId) return i;
          const newQty = Math.min(i.stock, Math.max(0, i.quantity + delta)); // ← clamp to stock
          const discAmt = i.discountType && i.discountValue
            ? i.discountType === "flat"
              ? i.discountValue * newQty
              : Math.round((i.sellingPrice * newQty * i.discountValue) / 100)
            : 0;
          return {
            ...i,
            quantity: newQty,
            discount_amount: discAmt,
            subtotal: i.sellingPrice * newQty - discAmt,
          };
        })
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((cartId: string) => {
    setCart((prev) => prev.filter((i) => i.cartId !== cartId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const grossAmount = cart.reduce((s, i) => s + i.sellingPrice * i.quantity, 0);
  const itemDiscountTotal = cart.reduce((s, i) => s + i.discount_amount, 0);

  return {
    cart,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    grossAmount,
    itemDiscountTotal,
  };
}