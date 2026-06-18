import { OnlineProvider, PaymentMethod } from "@/lib/Constant";
import { IPagination } from "./global";

// export type PaymentMethod =
//   | "cash" // staff POS — paid now
//   | "cash_on_delivery" // customer online — paid on delivery
//   | "card" // online gateway
//   | "mobile_banking" // online gateway (bKash/Nagad)
//   | "credit"; // staff POS — paid later

export type SaleStatus = "completed" | "returned" | "cancelled";
export type DiscountType = "flat" | "percentage" | null;
export type TOrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type TPaymentStatus = "unpaid" | "partial" | "paid";

export interface IOrder {
  company_id: string;
  _id: string;
  order_number: string;
  customer: {
    _id: string;
    name: string;
    phone: string;
  };

  items: IOrderItem[];
  shipping_address: IShippingAddress;

  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_charge: number;
  grand_total: number;

  paid_amount: number;
  due_amount: number; // grand_total - paid_amount

  payment_status: TPaymentStatus;
  payment_method: PaymentMethod | null;
  order_status: TOrderStatus;

  note: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface IShippingAddress {
  name: string;
  phone: string;
  //   email: string | null;
  address: string;
  city: string;
  zip: string | null;
  sameAsCustomer: boolean;
}
export interface IOrderItem {
  product: {
    _id: string;
    name: string;
    sku: string;
  };
  variant_id: string;
  name: string; // snapshot — product name at order time
  sku: string; // snapshot
  quantity: number;
  unit_price: number;
  total_price: number; // quantity * unit_price
}

export interface OrderState {
  orders: IOrder[];
  myOrders: IMyOrder[];
  singleOrder: IOrder | null;
  pagination: IPagination | null;
  loading: boolean;
  submitting: boolean; // separate flag for create/update — table still shows while form submits
  error: string | null;
  orderStatusCounts: IOrderStatusCounts | null;
}

export type ICreateOrderPayload = {
  userId: string | null;
  items: {
    product_id: string;
    variant_id: string;
    name: string; // snapshot — product name at order time
    // sku: string; // snapshot
    quantity: number;
  }[];

  name: string;
  phone: string;
  email: string | null;
  shipping_address: IShippingAddress;
  paid_amount?: number;
  payment_method: PaymentMethod | null;
  onlineProvider: OnlineProvider | undefined;
  note: string | undefined;
};

export type OrderQuery = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "dsc";
  orderStatus:
    | "Pending"
    | "processing"
    | "Shipped"
    | "Delivered"
    | "cancelled"
    | undefined;

  paymentStatus?: "partial" | "unpaid" | "paid";
  customerId?: string;
};
export interface IOrderStatusCounts {
  pending: number;
  shipped: number;
  delivered: number;
}

export interface IOrderItem {
  name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
   image?: string | null;
}

export interface IShippingAddress {
  name: string;
  phone: string;
  // email: string | null;
  address: string;
  city: string;
  zip: string | null;
}

export type PaymentStatus = "paid" | "partial" | "unpaid";

export type IOrderPaymentMethod =
  | "cash"
  | "cash_on_delivery"
  | "credit"
  | "card"
  | "mobile_banking";

// export type OrderStatus =
//   | "pending"
//   | "confirmed"
//   | "processing"
//   | "shipped"
//   | "delivered"
//   | "cancelled";

export interface IMyOrder {
  _id: string;
  order_number: string;

  shipping_address: IShippingAddress;

  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_charge: number;
  grand_total: number;

  paid_amount: number;
  due_amount: number;

  payment_status: PaymentStatus;
  payment_method: IOrderPaymentMethod;
  order_status: TOrderStatus;

  note: string | null;

  createdAt: string;
  updatedAt: string;

  items: IOrderItem[];
}

export interface IQueryMyOrder {
  page?: number;
  limit?: number;
  order_status?: string;
  search?: string;
}
