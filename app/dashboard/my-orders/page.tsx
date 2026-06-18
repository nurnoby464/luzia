"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { useEffect, useState, useCallback } from "react";
import {
  Package,
  Eye,
  Search,
  Calendar,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShoppingBag,
  ClipboardList,
  RefreshCw,
  X,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import {
  getMyOrders,
  selectMyOrders,
  selectOrderLoading,
  selectOrderPagination,
} from "@/lib/redux/slices/orderSlice";
import Pagination from "@/lib/shared/Pagination";
import { IMyOrder, IOrderPaymentMethod } from "@/lib/redux/types/order.type";
import { OrderStatus, PaymentStatus } from "../invoice/types/invoice.types";
import Image from "next/image";
import { useDebounce } from "@/lib/healper/useDebounce";

// ─── Types ────────────────────────────────────────────────────────────────────

// type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
// type PaymentStatus = "unpaid" | "partial" | "paid";
// type PaymentMethod = "cash" | "cash_on_delivery" | "card" | "mobile_banking" | "credit" | "online";

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  OrderStatus,
  { icon: React.ElementType; label: string; badge: string; text: string }
> = {
  pending: {
    icon: Clock,
    label: "Pending",
    badge: "bg-amber-50 border border-amber-200",
    text: "text-amber-700",
  },
  processing: {
    icon: RefreshCw,
    label: "Processing",
    badge: "bg-blue-50 border border-blue-200",
    text: "text-blue-700",
  },
  shipped: {
    icon: Truck,
    label: "Shipped",
    badge: "bg-violet-50 border border-violet-200",
    text: "text-violet-700",
  },
  delivered: {
    icon: CheckCircle,
    label: "Delivered",
    badge: "bg-emerald-50 border border-emerald-200",
    text: "text-emerald-700",
  },
  cancelled: {
    icon: XCircle,
    label: "Cancelled",
    badge: "bg-red-50 border border-red-200",
    text: "text-red-700",
  },
};

const PAYMENT_STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; badge: string; text: string }
> = {
  unpaid: {
    label: "Unpaid",
    badge: "bg-amber-50 border border-amber-200",
    text: "text-amber-700",
  },
  partial: {
    label: "Partial",
    badge: "bg-violet-50 border border-violet-200",
    text: "text-violet-700",
  },
  paid: {
    label: "Paid",
    badge: "bg-emerald-50 border border-emerald-200",
    text: "text-emerald-700",
  },
};

const TRACK_STEPS: {
  key: OrderStatus;
  icon: React.ElementType;
  label: string;
  desc: string;
}[] = [
  {
    key: "pending",
    icon: ClipboardList,
    label: "Order placed",
    desc: "Your order has been received and confirmed",
  },
  {
    key: "processing",
    icon: RefreshCw,
    label: "Processing",
    desc: "We're carefully preparing your items",
  },
  {
    key: "shipped",
    icon: Truck,
    label: "Shipped",
    desc: "Your order is on its way to you",
  },
  {
    key: "delivered",
    icon: CheckCircle,
    label: "Delivered",
    desc: "Order delivered successfully",
  },
];

const STATUS_ORDER: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const TABS: Array<{ key: string; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtAmt(n: number) {
  return "৳" + n.toLocaleString("en-BD");
}

function fmtMethod(m: IOrderPaymentMethod) {
  return m.replace(/_/g, " ");
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.badge} ${cfg.text}`}
    >
      <Icon size={11} strokeWidth={2.5} />
      {cfg.label}
    </span>
  );
};

const PaymentBadge = ({ status }: { status: PaymentStatus }) => {
  const cfg = PAYMENT_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge} ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
};

// ─── Tracking Timeline ────────────────────────────────────────────────────────

const TrackingTimeline = ({ status }: { status: OrderStatus }) => {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
        <XCircle size={18} className="text-red-600 shrink-0" />
        <p className="text-sm text-red-700">This order was cancelled.</p>
      </div>
    );
  }

  const currentIdx = STATUS_ORDER.indexOf(status);

  return (
    <div className="space-y-0">
      {TRACK_STEPS.map((step, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        const isLast = i === TRACK_STEPS.length - 1;
        const Icon = step.icon;

        return (
          <div key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  done
                    ? "bg-emerald-100 border-emerald-400"
                    : active
                      ? "bg-blue-100 border-blue-400"
                      : "bg-stone-100 border-stone-200"
                }`}
              >
                <Icon
                  size={14}
                  strokeWidth={2}
                  className={
                    done
                      ? "text-emerald-600"
                      : active
                        ? "text-blue-600"
                        : "text-stone-400"
                  }
                />
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-[28px] my-1 rounded-full ${
                    done ? "bg-emerald-300" : "bg-stone-200"
                  }`}
                />
              )}
            </div>
            <div className={`pb-5 ${isLast ? "pb-0" : ""}`}>
              <p
                className={`text-sm font-medium leading-8 ${
                  done || active ? "text-stone-900" : "text-stone-400"
                }`}
              >
                {step.label}
              </p>
              {(done || active) && (
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  {step.desc}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Order Detail Modal ───────────────────────────────────────────────────────

const OrderDetailModal = ({
  order,
  onClose,
}: {
  order: IMyOrder;
  onClose: () => void;
}) => {
  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-sm px-4 py-6 sm:py-12 overflow-y-auto"
      onClick={handleBackdrop}
    >
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4 border-b border-stone-100">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-stone-900">
              Order details
            </h2>
            <p className="text-xs text-stone-500 mt-0.5 font-mono">
              {order.order_number} ·{" "}
              {format(new Date(order.createdAt), "d MMM yyyy")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 transition-colors p-1 rounded-lg hover:bg-stone-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 sm:px-6 py-5 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Meta grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              {
                label: "Order status",
                value: <StatusBadge status={order.order_status} />,
              },
              {
                label: "Payment status",
                value: <PaymentBadge status={order.payment_status} />,
              },
              {
                label: "Payment method",
                value: (
                  <span className="text-sm font-medium text-stone-800 capitalize">
                    {fmtMethod(order.payment_method)}
                  </span>
                ),
              },
            ].map((cell) => (
              <div key={cell.label} className="bg-stone-50 rounded-xl p-3">
                <p className="text-xs text-stone-500 mb-1.5">{cell.label}</p>
                {cell.value}
              </div>
            ))}
          </div>

          {/* Tracking */}
          <div>
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-4">
              Tracking
            </h3>
            <TrackingTimeline status={order.order_status} />
          </div>

          {/* Items */}
          <div>
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
              Items
            </h3>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex gap-3 items-center p-3 bg-stone-50 rounded-xl"
                >
                  <div className="w-10 h-10 bg-white border border-stone-200 rounded-lg overflow-hidden shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={18} className="text-stone-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500 font-mono mt-0.5">
                      {item.sku} · Qty {item.quantity}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-stone-900">
                      {fmtAmt(item.total_price)}
                    </p>
                    <p className="text-xs text-stone-500">
                      {item.quantity} × {fmtAmt(item.unit_price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price summary */}
          <div>
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
              Price summary
            </h3>
            <div className="bg-stone-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm text-stone-600">
                <span>Subtotal</span>
                <span>{fmtAmt(order.subtotal)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-sm text-emerald-700">
                  <span>Discount</span>
                  <span>−{fmtAmt(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-stone-600">
                <span>Tax</span>
                <span>{fmtAmt(order.tax_amount)}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-600">
                <span>Shipping</span>
                <span>
                  {order.shipping_charge === 0 ? (
                    <span className="text-emerald-700">Free</span>
                  ) : (
                    fmtAmt(order.shipping_charge)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-stone-900 pt-2 border-t border-stone-200">
                <span>Grand total</span>
                <span>{fmtAmt(order.grand_total)}</span>
              </div>
              {order.due_amount > 0 && (
                <div className="flex justify-between text-sm text-amber-700 pt-1">
                  <span>Due amount</span>
                  <span className="font-medium">{fmtAmt(order.due_amount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Shipping address */}
          <div>
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
              Shipping address
            </h3>
            <div className="flex gap-3 p-3 sm:p-4 bg-stone-50 rounded-xl">
              <MapPin size={16} className="text-stone-400 mt-0.5 shrink-0" />
              <div className="text-sm text-stone-600 space-y-0.5">
                <p className="font-medium text-stone-900">
                  {order.shipping_address.name}
                </p>
                <p>{order.shipping_address.phone}</p>
                <p>{order.shipping_address.address}</p>
                <p>
                  {order.shipping_address.city}
                  {order.shipping_address.zip
                    ? ` - ${order.shipping_address.zip}`
                    : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Note */}
          {order.note && (
            <div>
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
                Order note
              </h3>
              <p className="text-sm text-stone-600 bg-stone-50 rounded-xl p-3 sm:p-4">
                {order.note}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-stone-100 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors text-stone-700"
          >
            Close
          </button>
          <button className="flex items-center justify-center gap-2 px-4 py-2 text-sm border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors text-stone-700">
            <Printer size={15} />
            Print
          </button>
          {order.order_status === "delivered" && (
            <button className="flex items-center justify-center gap-2 px-4 py-2 text-sm bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition-colors">
              <Download size={15} />
              Download invoice
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Order Card ───────────────────────────────────────────────────────────────

const OrderCard = ({
  order,
  onView,
}: {
  order: IMyOrder;
  onView: (order: IMyOrder) => void;
}) => {
  return (
    <div className="bg-white border border-stone-100 rounded-2xl shadow-sm hover:shadow-md hover:border-stone-200 transition-all duration-200 overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-4 border-b border-stone-100">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <span className="font-mono text-sm font-medium text-stone-900">
              {order.order_number}
            </span>
            <span className="hidden sm:inline text-stone-300">·</span>
            <span className="flex items-center gap-1 text-xs text-stone-500">
              <Calendar size={12} className="shrink-0" />
              {format(new Date(order.createdAt), "d MMM yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <StatusBadge status={order.order_status} />
            <span className="text-base font-bold text-stone-900">
              {fmtAmt(order.grand_total)}
            </span>
          </div>
        </div>
      </div>

      {/* Items preview */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-stone-100">
        <div className="flex flex-wrap gap-3">
          {order.items.slice(0, 3).map((item, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-stone-50 border border-stone-100 rounded-lg overflow-hidden shrink-0">
                {item.image ? (
                  <Image
                  loading="lazy"
                    src={item.image}
                    alt={item.name}
                    height={120} width={120}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package size={16} className="text-stone-400" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-stone-800 leading-tight max-w-[140px] truncate">
                  {item.name}
                </p>
                <p className="text-xs text-stone-400 mt-0.5">
                  Qty {item.quantity}
                </p>
              </div>
            </div>
          ))}
          {order.items.length > 3 && (
            <div className="flex items-center text-xs text-stone-400">
              +{order.items.length - 3} more
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-stone-500 capitalize">
            {fmtMethod(order.payment_method)}
          </span>
          <PaymentBadge status={order.payment_status} />
          {order.due_amount > 0 && (
            <span className="text-xs text-amber-600 font-medium">
              Due: {fmtAmt(order.due_amount)}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onView(order)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors text-stone-700"
          >
            <Eye size={13} />
            <span className="hidden sm:inline">View details</span>
            <span className="sm:hidden">Details</span>
          </button>
          {order.order_status === "shipped" && (
            <button
              onClick={() => onView(order)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-violet-200 bg-violet-50 rounded-lg hover:bg-violet-100 transition-colors text-violet-700"
            >
              <Truck size={13} />
              Track
            </button>
          )}
          {order.order_status === "delivered" && (
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors">
              <Download size={13} />
              Invoice
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

const SkeletonCard = () => (
  <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden animate-pulse">
    <div className="px-5 py-4 border-b border-stone-100 flex justify-between">
      <div className="space-y-2">
        <div className="h-4 w-36 bg-stone-100 rounded" />
        <div className="h-3 w-24 bg-stone-100 rounded" />
      </div>
      <div className="h-5 w-20 bg-stone-100 rounded-full" />
    </div>
    <div className="px-5 py-3.5 border-b border-stone-100 flex gap-4">
      {[1, 2].map((i) => (
        <div key={i} className="flex gap-2.5">
          <div className="w-9 h-9 bg-stone-100 rounded-lg" />
          <div className="space-y-1.5 pt-0.5">
            <div className="h-3 w-28 bg-stone-100 rounded" />
            <div className="h-2.5 w-12 bg-stone-100 rounded" />
          </div>
        </div>
      ))}
    </div>
    <div className="px-5 py-3 flex justify-between">
      <div className="h-5 w-32 bg-stone-100 rounded-full" />
      <div className="h-7 w-24 bg-stone-100 rounded-lg" />
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MyOrdersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<IMyOrder | null>(null);

  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectOrderLoading);
  const myOrders = useAppSelector(selectMyOrders);
  const myOrderPagination = useAppSelector(selectOrderPagination);
  const debounceSearch = useDebounce({value:searchTerm,delay:500})

  const loadMyOrders = useCallback(() => {
    dispatch(
      getMyOrders({
        page: currentPage,
        order_status: activeTab === "all" ? undefined : activeTab,
        search: debounceSearch || undefined,
      }),
    );
  }, [dispatch, currentPage, activeTab, debounceSearch]);

  useEffect(() => {
    loadMyOrders();
  }, [loadMyOrders]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  const orders = myOrders ?? [];
  const total = myOrderPagination?.total ?? 0;
  const totalPages = myOrderPagination?.totalPages ?? 1;

  return (
    <>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Page header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-semibold text-stone-900">
            My orders
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Track and manage all your orders in one place
          </p>
        </div>

        {/* Filters */}
        <div className="space-y-3 mb-5">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              placeholder="Search by order number…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border text-black border-stone-200 rounded-xl text-sm bg-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition-all"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Order count — from server total, not current page length */}
        {!loading && (
          <p className="text-xs text-stone-400 mb-4">
            {total} order{total !== 1 ? "s" : ""} found
          </p>
        )}

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-stone-100 rounded-2xl p-10 sm:p-16 text-center">
            <ShoppingBag size={48} className="mx-auto text-stone-200 mb-4" />
            <h3 className="text-base font-medium text-stone-800 mb-1">
              No orders found
            </h3>
            <p className="text-sm text-stone-400 mb-6">
              {searchTerm || activeTab !== "all"
                ? "Try adjusting your filters"
                : "You haven't placed any orders yet"}
            </p>
            {!searchTerm && activeTab === "all" && (
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-stone-900 text-white text-sm rounded-xl hover:bg-stone-800 transition-colors"
              >
                Start shopping
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onView={setSelectedOrder}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            page={currentPage}
            setPage={setCurrentPage}
            totalPages={totalPages}
          />
        )}
      </div>

      {/* Detail modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  );
}