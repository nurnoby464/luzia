export interface SaleItem {
  productId: string;
  variantId: string;
  quantity: number;
  sellingPrice: number;
  discountType?: "flat" | "percentage" | null;
  discountValue: number;
}

export interface CreateSalePayload {
  customerId?: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  items: SaleItem[];
  paymentMethod:
    | "cash"
    | "cash_on_delivery"
    | "credit"
    | "card"
    | "mobile_banking";
  paidAmount: number;
  note?: string | null;
  discount: string;
}

export interface ISaleState {
  sales: [];
  selected: string | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}
