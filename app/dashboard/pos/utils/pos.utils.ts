// pos.utils.ts

import type { IVariant } from "../types/pos.types";
import type { IAttribute } from "../types/pos.types";

// ─── Discount Calculator ───────────────────────────────────────────────────────

export function calcDiscount(variant: IVariant, qty: number): number {
  if (!variant.discountType || !variant.discountValue) return 0;
  if (variant.discountType === "flat") return variant.discountValue * qty;
  return Math.round((variant.selling_price * qty * variant.discountValue) / 100);
}

// ─── Currency Formatter ───────────────────────────────────────────────────────

export function fmtBDT(n: number): string {
  return "৳" + n.toLocaleString("en-BD");
}

// ─── Attribute Label ──────────────────────────────────────────────────────────

export function attrLabel(attrs: IAttribute[]): string {
  if (!attrs || attrs.length === 0) return "";
  return attrs.map((a) => a.value).join(" · ");
}