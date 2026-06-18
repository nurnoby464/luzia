// ── Request types ────────────────────────────────────────────────

export interface PurchaseItem {
  productId?: string;
  categoryId?: string;
  product_name: string;
  categoryName: string;
  color: string;
  size: string;
  unit_price: number;
  selling_price: number;
  quantity: number;
  low_stock_alert?: number;
  images: string[];
  parentCategoryId?: string;
  parentCategoryName?: string;
}

export interface CreatePurchasePayload {
  vendor_id: string;
  vendorPhone: string;
  vendorEmail?: string;
  vendorName: string;
  purchase_date: string;
  paid_amount: number;
  note: string;
  items: PurchaseItem[];
  low_stock_alert?: number;
}

export interface PurchaseQuery {
  page?: number;
  limit?: number;
  status?: string;
}

// ── Response types ───────────────────────────────────────────────

export interface PurchaseVendor {
  _id: string;
  name: string;
  phone: string;
}

export interface PurchaseProduct {
  _id: string;
  name: string;
  sku: string;
  buying_price: number;
  has_variants: boolean;
  images: string[];
  selling_price: number;
}

export interface PurchaseCreatedBy {
  _id: string;
  name: string;
  email: string;
}

export interface IPurchaseItem {
  product_id: string;
  variant_id: string;
  product_name: string;
  sku: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unit_price: number;
  selling_price: number;
  total: number;
  categoryId?: string;
  categoryName?: string;
  parentCategoryId?: string;
  parentCategoryName?: string;
}

export interface Purchase {
  _id: string;
  company_id: string;
  vendor_id: PurchaseVendor;
  items: IPurchaseItem[];
  product_ids: PurchaseProduct[];
  item_count: number;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status: "paid" | "partial" | "pending";
  purchase_date: string;
  note: string;
  createdBy: PurchaseCreatedBy;
  createdAt: string;
  updatedAt: string;
}

export interface PurchasePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PurchaseListResponse {
  success: boolean;
  message: string;
  data: Purchase[];
  pagination: PurchasePagination;
}

// ── Redux state ──────────────────────────────────────────────────

export interface PurchaseState {
  purchases: Purchase[];
  selected: Purchase | null;
  pagination: PurchasePagination | null;
  loading: boolean;
  submitting: boolean; // separate flag for create/update — table still shows while form submits
  error: string | null;
}

export interface PurchaseDetailResponse {
  success: boolean;
  message: string;
  data: Purchase;
}

export type UpdateStockPayload = {
  variantId: string;
  productName: string;
  quantity: number;
  sellingPrice: number;
  buyingPrice: number;
  totalPrice: number;
  paidAmount: number;
  change: number;
  purchaseDate?: string;
  note?: string;
};

export interface UpdatePaymentPayload {
  purchaseId: string;
  paid_amount: number;
  note?: string;
  paymentMethod: "cash" | "online";
}
