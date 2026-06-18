"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  getOrders,
  selectOrderLoading,
  selectOrderPagination,
  selectOrders,
  selectOrderStatusCounts,
} from "@/lib/redux/slices/orderSlice";
import { IOrderStatusCounts, OrderQuery } from "@/lib/redux/types/order.type";
import Pagination from "@/lib/shared/Pagination";
import React, { useCallback, useEffect, useState } from "react";
// import { MOCK_INVOICE } from "../invoice/data/mock-invoice";
import { IInvoice } from "../invoice/types/invoice.types";
import InvoiceModal from "../invoice/components/InvoiceModal";

type OrderStatus = "Pending" | "Shipped" | "Delivered";

// Maps UI tab → actual API order_status value
const statusApiMap: Record<OrderStatus, OrderQuery["orderStatus"]> = {
  Pending: "Pending",
  Shipped: "Shipped",
  Delivered: "Delivered",
};

const statusConfig = {
  //   Recent: {
  //     label: "Recent Order",
  //     activeClass: "bg-blue-600 text-white shadow-lg shadow-blue-200",
  //     inactiveClass:
  //       "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50",
  //     badgeClass: "bg-blue-100 text-blue-700",
  //     rowClass: "hover:bg-blue-50/40",
  //   },
  Pending: {
    label: "Pending Order",
    activeClass: "bg-amber-500 text-white shadow-lg shadow-amber-200",
    inactiveClass:
      "bg-white text-amber-600 border border-amber-200 hover:bg-amber-50",
    badgeClass: "bg-amber-100 text-amber-700",
    rowClass: "hover:bg-amber-50/40",
  },
  Shipped: {
    label: "Shipped Order",
    activeClass: "bg-violet-600 text-white shadow-lg shadow-violet-200",
    inactiveClass:
      "bg-white text-violet-600 border border-violet-200 hover:bg-violet-50",
    badgeClass: "bg-violet-100 text-violet-700",
    rowClass: "hover:bg-violet-50/40",
  },
  Delivered: {
    label: "Delivered Order",
    activeClass: "bg-emerald-600 text-white shadow-lg shadow-emerald-200",
    inactiveClass:
      "bg-white text-emerald-600 border border-emerald-200 hover:bg-emerald-50",
    badgeClass: "bg-emerald-100 text-emerald-700",
    rowClass: "hover:bg-emerald-50/40",
  },
};

const statusIcons: Record<OrderStatus, string> = {
  //   Recent: "🕐",
  Pending: "⏳",
  Shipped: "🚚",
  Delivered: "✅",
};

export default function Page() {
  const [activeStatus, setActiveStatus] = useState<OrderStatus>("Pending");
  // const [selectedInvoice, setSelectedInvoice] = useState<string>("");
  const [invoiceData, setInvoiceData] = useState<IInvoice | null>(null);
  const dispatch = useAppDispatch();
  const orders = useAppSelector(selectOrders);
  const orderLoading = useAppSelector(selectOrderLoading);
  const orderStatusCounts = useAppSelector(selectOrderStatusCounts);
  const orderPagination = useAppSelector(selectOrderPagination);
  const [page, setPage] = useState(1);
  const limit = 10;
console.log(invoiceData)
  const config = statusConfig[activeStatus];

  const loadOrders = useCallback(async () => {
    await dispatch(
      getOrders({
        orderStatus: statusApiMap[activeStatus],
        page,
        limit,
      }),
    );
  }, [dispatch, activeStatus, page, limit]);

  const loadInvoices = useCallback(async (id: string) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/invoices/${id}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );
    if (res.ok) {
      const data = await res.json();
      setInvoiceData(data.data);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Count per tab — handles lowercase "pending" from MongoDB
  const getCount = (tab: OrderStatus) => {
    if (!orderStatusCounts) return 0;
    const key = tab.toLowerCase() as keyof IOrderStatusCounts;
    return orderStatusCounts[key];
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
          Order Management
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Track and manage all customer orders
        </p>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        {(Object.keys(statusConfig) as OrderStatus[]).map((status) => {
          const isActive = activeStatus === status;
          const count = getCount(status);
          return (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                isActive
                  ? statusConfig[status].activeClass
                  : statusConfig[status].inactiveClass
              }`}
            >
              <span>{statusIcons[status]}</span>
              {statusConfig[status].label}
              <span
                className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                  isActive
                    ? "bg-white/30 text-white"
                    : statusConfig[status].badgeClass
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Table Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{statusIcons[activeStatus]}</span>
            <span className="font-semibold text-slate-700">
              {config.label}s
            </span>
          </div>
          <span className="text-sm text-slate-400">
            {orders?.length} record{orders?.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left">
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Order #
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Customer Name
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Address
                </th>
                {activeStatus === "Delivered" && (
                  <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Invoice
                  </th>
                )}
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Product Name
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Grand Total
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  view
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orderLoading ? (
                <tr>
                  <td
                    colSpan={activeStatus === "Delivered" ? 9 : 8}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-5 w-5 text-slate-400"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                      <span>Loading orders...</span>
                    </div>
                  </td>
                </tr>
              ) : orders?.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeStatus === "Delivered" ? 9 : 8}
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    <div className="text-3xl mb-2">📭</div>
                    <div>No {config.label.toLowerCase()}s found</div>
                  </td>
                </tr>
              ) : (
                orders?.map((order) => (
                  <tr
                    key={order._id}
                    className={`transition-colors duration-150 ${config.rowClass}`}
                  >
                    <td className="px-5 py-4 text-xs text-slate-400 font-mono">
                      {order?.order_number}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {order?.customer?.name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {order?.customer?.phone}
                    </td>
                    <td
                      className="px-5 py-4 text-slate-600 max-w-45 truncate cursor-wait"
                      title={`${order?.shipping_address?.address}, ${order?.shipping_address?.city}, ${order?.shipping_address?.zip}`}
                    >
                      {order?.shipping_address?.address},{" "}
                      {order?.shipping_address?.city}
                    </td>
                    {activeStatus === "Delivered" && (
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-100">
                          🧾 {order.order_number}
                        </span>
                      </td>
                    )}
                    <td className="px-5 py-4 text-slate-700">
                      {order?.items?.map((item, index) => (
                        <p key={index} className="text-xs">
                          {item.name}{" "}
                          <span className="text-slate-400">
                            ×{item.quantity}
                          </span>
                        </p>
                      ))}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      ৳{order?.grand_total}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          order?.payment_status === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-600"
                        }`}
                      >
                        {order?.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500 text-xs">
                      {new Date(order?.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-4 text-slate-500 text-xs">
                      <button
                        onClick={() => loadInvoices(order._id)}
                        className="px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        {/* View Invoice */}
                        View Invoice 
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-2">
        {orderPagination && orderPagination?.totalPages > 1 && (
          <Pagination
            page={page}
            setPage={setPage}
            totalPages={orderPagination?.totalPages ?? 1}
          ></Pagination>
        )}
      </div>
      {invoiceData && (
        <InvoiceModal
          invoice={invoiceData}
          open={!!invoiceData}
          onClose={() => setInvoiceData(null)}
          currency="BDT" // "BDT" | "USD" | "EUR"
        />
      )}
    </div>
  );
}
