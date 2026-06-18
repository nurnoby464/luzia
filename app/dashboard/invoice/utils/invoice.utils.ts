import {
  InvoiceStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "../types/invoice.types";

// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatCurrency(
  amount: number,
  currency: string = "BDT",
): string {
  const symbols: Record<string, string> = {
    BDT: "৳",
    USD: "$",
    EUR: "€",
  };
  const symbol = symbols[currency] ?? currency;
  return `${symbol}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── Dates ────────────────────────────────────────────────────────────────────

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Invoice Status ───────────────────────────────────────────────────────────

export const invoiceStatusConfig: Record<
  InvoiceStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Unpaid",
    className:
      "bg-amber-50 text-amber-700 border border-amber-200",
  },
  partial: {
    label: "Partially Paid",
    className:
      "bg-blue-50 text-blue-700 border border-blue-200",
  },
  paid: {
    label: "Paid",
    className:
      "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border border-red-200",
  },
};

// ─── Order Status ─────────────────────────────────────────────────────────────

export const orderStatusConfig: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-slate-100 text-slate-600",
  },
  processing: {
    label: "Processing",
    className: "bg-blue-50 text-blue-700",
  },
  shipped: {
    label: "Shipped",
    className: "bg-indigo-50 text-indigo-700",
  },
  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-600",
  },
};

// ─── Payment Status ───────────────────────────────────────────────────────────

export const paymentStatusConfig: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: { label: "Unpaid", className: "bg-rose-50 text-rose-700" },
  partial: { label: "Partial", className: "bg-amber-50 text-amber-700" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
};

// ─── Payment Method ───────────────────────────────────────────────────────────

export const paymentMethodLabels: Record<string, string> = {
  cash: "Cash",
  cash_on_delivery: "Cash on Delivery",
  card: "Card",
  mobile_banking: "Mobile Banking",
  credit: "Credit",
  online: "Online Payment",
};

export function getPaymentMethodLabel(method: PaymentMethod): string {
  if (!method) return "—";
  return paymentMethodLabels[method] ?? method;
}

export function isCOD(method: PaymentMethod): boolean {
  return method === "cash_on_delivery";
}

export function isOnlinePayment(method: PaymentMethod): boolean {
  return method === "online" || method === "mobile_banking" || method === "card";
}