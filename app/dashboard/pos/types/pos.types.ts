// ─── POS Type Definitions ─────────────────────────────────────────────────────
// These types mirror the REAL API shape from your backend.
// "POS-only" fields (discountType, discountValue) that don't exist in the
// backend are kept here intentionally — they will be added to the DB later,
// or calculated in the POS service layer. Each such field is marked with ⚠️.

// ─── Shared sub-types (match your product.type.ts exactly) ───────────────────

// Populated category object that comes inside IProduct.category_id
export interface IPOSCategory {
  _id: string;
  name: string;
  slug: string;
  depth: number;
}

// Variant attribute — same shape as IVariantAttribute in product.type.ts
export interface IAttribute {
  key: string;
  value: string;
}

// ─── IVariant (POS view) ──────────────────────────────────────────────────────
// Matches IVariant from product.type.ts plus two POS-only discount fields.
// When these come from the real API the discount fields will be real values.
// Until then, the dummy data sets them to null / 0.
export interface IVariant {
  _id: string;
  product_id: string; // from real API
  company_id: string; // from real API
  sku: string;
  attributes: IAttribute[];
  image: string | null;

  buying_price: number; // from real API (not shown in POS UI, but kept for data consistency)
  selling_price: number;
  profit: number; // from real API
  profit_margin: number; // from real API

  stock: number;
  low_stock_alert: number;

  is_active: boolean;

  // ⚠️ POS-only: not yet in your backend IVariant.
  // Will be added to the variant schema later (e.g. discount_type, discount_value).
  // For now the dummy data sets these to null / 0.
  discountType: "flat" | "percentage" | null;
  discountValue: number;

  createdAt?: string;
  updatedAt?: string;
}

// ─── IProduct (POS view) ──────────────────────────────────────────────────────
// Matches your real IProduct from product.type.ts.
// Two differences from the old POS dummy type:
//   1. category is now category_id: IPOSCategory (populated object, not a string)
//   2. variants: IVariant[] is injected by the POS after fetching the single
//      product endpoint — the list endpoint does NOT return variants.
export interface IProduct {
  _id: string;
  company_id: string;

  // Real API returns category_id as a populated object
  category_id: IPOSCategory;

  name: string;
  slug: string;
  description: string | null;
  images: string[];

  sku: string; // base product SKU (no-variant products use this)

  selling_price: number; // base price (no-variant products use this)
  buying_price: number;

  stock: number; // base stock (no-variant products use this)
  low_stock_alert: number;
  profit?: number;
  profit_margin?: number;
  has_variants: boolean;
  is_active: boolean;

  display_price_min: number;
  display_price_max: number;
  total_stock: number;
  variant_count: number;
  has_discount: boolean;
  // variants is NOT in the list API response — it is populated locally after
  // calling the single product endpoint. Starts as [] until fetched.
  variants: IVariant[];

  createdAt?: string;
  updatedAt?: string;
}

// ─── ICartItem ────────────────────────────────────────────────────────────────
// What gets stored in the cart. Flat snapshot — no nested objects.
export interface ICartItem {
  cartId: string; // == variantId (or productId for no-variant products)
  productId: string;
  variantId: string; // same as productId when has_variants is false
  productName: string;
  sku: string;
  attributes: IAttribute[]; // [] for no-variant products
  image: string | null;
  stock: number;
  sellingPrice: number;

  // ⚠️ POS-only discount fields (mirrors IVariant.discountType/discountValue)
  discountType: "flat" | "percentage" | null;
  discountValue: number;
  discount_amount: number; // calculated: flat*qty or price*qty*pct/100

  quantity: number;
  subtotal: number; // (unitPrice * quantity) - discount_amount
}

// ─── ICustomerResult ──────────────────────────────────────────────────────────
// Shape returned by the customer search endpoint (to be wired to real API).
export interface ICustomerResult {
  _id: string;
  name: string;
  phone: string;
}

// ─── PaymentMethod ────────────────────────────────────────────────────────────
export type PaymentMethod = "cash" | "card" | "mobile_banking" | "credit";

// ─── ISaleReceipt ─────────────────────────────────────────────────────────────
// Passed to ReceiptModal after a successful sale submission.
export interface ISaleReceipt {
  saleCode: string;
  items: ICartItem[];
  grossAmount: number;
  discountTotal: number;
  netAmount: number;
  paidAmount: number;
  changeAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  note: string;
  saleDate: Date;
}
