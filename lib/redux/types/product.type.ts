import { IPagination } from "./global";

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  depth: number;
  path?: string; // exists in single product API
}

export interface IVendor {
  _id: string;
  name: string;
  phone: string;
  email?: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
}

// ==============================
// PRODUCT (LIST)
// ==============================

export interface IProduct {
  _id: string;
  company_id: string;

  category_id: ICategory;
  vendor_id: IVendor;

  name: string;
  slug: string;
  description: string | null;
  images: string[];

  sku: string;

  buying_price: number;
  selling_price: number;

  profit: number;
  profit_margin: number;

  stock: number;
  low_stock_alert: number;

  has_variants: boolean;
  is_active: boolean;

  display_price_min: number;
  display_price_max: number;
  total_stock: number;
  variant_count: number;
  has_discount: boolean;

  createdBy: string | IUser; // ⚠️ list vs single difference

  createdAt: string;
  updatedAt: string;

  __v: number;
}
// product variant

export interface IProductVariantData {
  _id: string;
  product_id: string;
  company_id: string;
  sku: string;
  image: string | null;

  buying_price: number;
  selling_price: number;
  profit: number;
  profit_margin: number;

  stock: number;
  low_stock_alert: number;

  is_active: boolean;

  productName: string;
  color: string;
  size: string;
}
export interface IProductVariant {
  products: IProductVariantData[];
  totalProduct: number;
  outOfStock: number;
  selling_price: number;
  stock: number;
  lowStock: number;
  reminderStock: number;
}

// ==============================
// VARIANT
// ==============================

export interface IVariantAttribute {
  key: string;
  value: string;
}

export interface IVariant {
  _id: string;

  product_id: string;
  company_id: string;

  attributes: IVariantAttribute[];

  sku: string;
  image: string | null;

  buying_price: number;
  selling_price: number;

  profit: number;
  profit_margin: number;

  stock: number;
  low_stock_alert: number;

  is_active: boolean;

  createdAt: string;
  updatedAt: string;

  __v: number;
}

// ==============================
// PAGINATION (LIST API)
// ==============================

// ==============================
// API RESPONSES
// ==============================

// 🔹 Product List Response
export interface IProductListResponse {
  success: boolean;
  message: string;
  data: IProduct[];
  pagination: IPagination;
}

// 🔹 Single Product Response
export interface ISingleProductData {
  product: IProduct;
  variants: IVariant[];
}

export interface ISingleProductResponse {
  success: boolean;
  message: string;
  data: ISingleProductData;
}

// ==============================
// GENERIC (OPTIONAL BEST PRACTICE)
// ==============================

export interface IApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: IPagination;
}

export interface ProductState {
  products: IProduct[];
  productVariant: IProductVariant | null;
  selected: IProduct | null;
  fetching: boolean;
  pagination?: IPagination | null;

  loading: boolean;
  submitting: boolean; // for create/update

  error: string | null;
}

export interface ProductQuery {
  search?: string;
  page?: number;
  limit?: number;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
  category_id?: string;
  filter?: string;
}
export interface ProductVariantQuery {
  search?: string;
  page?: number;
  limit?: number;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
  stock?: "lowStock" | "outOfStock" | "reminderStock";
}

export type EditProductPayload = {
  variantId:string;
  sellingPrice: number;
  newImage?: string | null;
  previousImage: string | null;
  alertStock?: number;
};
// usage example:
// export type ProductListResponse = IApiResponse<IProduct[]>;
// export type SingleProductResponse = IApiResponse<ISingleProductData>;
