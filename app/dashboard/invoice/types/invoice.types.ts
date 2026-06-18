// ─── Shared ───────────────────────────────────────────────────────────────────

export type ObjectId = string;

// ─── Company ──────────────────────────────────────────────────────────────────

export interface ICompany {
  _id: ObjectId;
  company_name: string;
  company_email: string;
  phone: string;
  address: string;
  logo?: string;
  domain?: string;
  subdomain?: string;
  status: "active" | "inactive" | "suspended";
}

// ─── Customer ─────────────────────────────────────────────────────────────────

export interface ICustomer {
  _id: ObjectId;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  totalPurchased: number;
  totalPaid: number;
  due: number;
  credit: number;
  tags: string[];
  lastPurchasedAt?: string | null;
  isActive: boolean;
}

// ─── Order ────────────────────────────────────────────────────────────────────

export interface IShippingAddress {
  name: string;
  phone: string;
  email?: string | null;
  address: string;
  city: string;
  zip?: string | null;
}

export type PaymentMethod =
  | "cash"
  | "cash_on_delivery"
  | "card"
  | "mobile_banking"
  | "credit"
  | "online"
  | null;

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "partial" | "paid";

export interface IOrder {
  _id: ObjectId;
  order_number: string;
  shipping_address: IShippingAddress;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  note?: string | null;
  createdAt: string;
}

// ─── Invoice ──────────────────────────────────────────────────────────────────

export type InvoiceStatus = "unpaid" | "partial" | "paid" | "cancelled";

export interface IInvoiceItem {
  product: ObjectId;
  variant: ObjectId;
  name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface IInvoice {
  _id: ObjectId;
  invoiceNumber: string;
  order: IOrder;
  company: ICompany;
  customer: ICustomer;
  items: IInvoiceItem[];

  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCharge: number;
  grandTotal: number;

  paidAmount: number;
  dueAmount: number;

  paymentMethod: PaymentMethod;
  status: InvoiceStatus;

  issuedAt: string;
  deliveryDate?: string | null;
  paidDate?: string | null;
  note?: string | null;

  createdAt: string;
  updatedAt: string;
}