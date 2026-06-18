"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IInvoice } from "../types/invoice.types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getPaymentMethodLabel,
  invoiceStatusConfig,
  isCOD,
  isOnlinePayment,
  orderStatusConfig,
} from "../utils/invoice.utils";

// ─── Props ────────────────────────────────────────────────────────────────────

interface InvoiceModalProps {
  invoice: IInvoice;
  open: boolean;
  onClose: () => void;
  currency?: string;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Badge({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide ${className}`}
    >
      {children}
    </span>
  );
}

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between items-baseline py-[5px] border-b border-dashed border-slate-100 last:border-0">
      <span className="text-[11px] uppercase tracking-widest text-slate-400 font-medium shrink-0 pr-3">
        {label}
      </span>
      <span
        className={`text-[12.5px] text-slate-700 font-medium text-right ${
          mono ? "font-mono" : ""
        }`}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-slate-400 text-sm">{icon}</span>
      <span className="text-[10px] uppercase tracking-[2px] text-slate-400 font-semibold">
        {children}
      </span>
    </div>
  );
}

// ─── Payment Detail Block ─────────────────────────────────────────────────────

// function PaymentDetailBlock({
//   invoice,
//   currency,
// }: {
//   invoice: IInvoice;
//   currency: string;
// }) {
//   const { paymentMethod, grandTotal, paidAmount, dueAmount, paidDate, status } =
//     invoice;

//   if (isCOD(paymentMethod)) {
//     return (
//       <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
//         <p className="text-[10px] uppercase tracking-[2px] text-emerald-700 font-semibold mb-3">
//           Cash on Delivery
//         </p>
//         <div className="space-y-1.5">
//           <InfoRow
//             label="Collect Amount"
//             value={formatCurrency(grandTotal, currency)}
//             mono
//           />
//           <InfoRow label="Collect At" value="Upon delivery" />
//           <InfoRow label="Change Required" value="Exact amount preferred" />
//         </div>
//         <p className="mt-3 text-[11px] text-emerald-700/80 leading-relaxed">
//           Our delivery agent will collect the full payment upon handing over the
//           parcel. Exact change is appreciated.
//         </p>
//       </div>
//     );
//   }

//   if (isOnlinePayment(paymentMethod)) {
//     return (
//       <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
//         <p className="text-[10px] uppercase tracking-[2px] text-blue-700 font-semibold mb-3">
//           Online Payment
//         </p>
//         <div className="space-y-1.5">
//           <InfoRow
//             label="Method"
//             value={getPaymentMethodLabel(paymentMethod)}
//           />
//           <InfoRow
//             label="Total Charged"
//             value={formatCurrency(grandTotal, currency)}
//             mono
//           />
//           <InfoRow
//             label="Paid Amount"
//             value={formatCurrency(paidAmount, currency)}
//             mono
//           />
//           {dueAmount > 0 && (
//             <InfoRow
//               label="Due Amount"
//               value={
//                 <span className="text-rose-600">
//                   {formatCurrency(dueAmount, currency)}
//                 </span>
//               }
//               mono
//             />
//           )}
//           <InfoRow label="Paid On" value={formatDateTime(paidDate)} />
//           <InfoRow
//             label="Payment Status"
//             value={
//               <Badge
//                 className={
//                   status === "paid"
//                     ? "bg-emerald-100 text-emerald-700"
//                     : "bg-amber-100 text-amber-700"
//                 }
//               >
//                 {status === "paid" ? "✓ Confirmed" : "Pending"}
//               </Badge>
//             }
//           />
//         </div>
//       </div>
//     );
//   }

//   if (paymentMethod === "cash") {
//     return (
//       <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
//         <p className="text-[10px] uppercase tracking-[2px] text-slate-600 font-semibold mb-3">
//           Cash Payment
//         </p>
//         <div className="space-y-1.5">
//           <InfoRow
//             label="Amount"
//             value={formatCurrency(grandTotal, currency)}
//             mono
//           />
//           <InfoRow
//             label="Paid"
//             value={formatCurrency(paidAmount, currency)}
//             mono
//           />
//           {dueAmount > 0 && (
//             <InfoRow
//               label="Due"
//               value={
//                 <span className="text-rose-600">
//                   {formatCurrency(dueAmount, currency)}
//                 </span>
//               }
//               mono
//             />
//           )}
//         </div>
//       </div>
//     );
//   }

//   if (paymentMethod === "credit") {
//     return (
//       <div className="rounded-xl bg-violet-50 border border-violet-200 p-4">
//         <p className="text-[10px] uppercase tracking-[2px] text-violet-700 font-semibold mb-3">
//           Credit
//         </p>
//         <div className="space-y-1.5">
//           <InfoRow
//             label="Grand Total"
//             value={formatCurrency(grandTotal, currency)}
//             mono
//           />
//           <InfoRow
//             label="Due Amount"
//             value={
//               <span className="text-rose-600">
//                 {formatCurrency(dueAmount, currency)}
//               </span>
//             }
//             mono
//           />
//           <InfoRow label="Credit Terms" value="As per agreement" />
//         </div>
//       </div>
//     );
//   }

//   return null;
// }

// ─── Print Styles ─────────────────────────────────────────────────────────────

const PRINT_STYLES = `
@media print {
  body * { visibility: hidden !important; }
  #invoice-print-zone,
  #invoice-print-zone * { visibility: visible !important; }
  #invoice-print-zone {
    position: absolute !important;
    inset: 0 !important;
    overflow: visible !important;
    padding: 2rem !important;
  }
  .no-print { display: none !important; }
}
`;

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InvoiceModal({
  invoice,
  open,
  onClose,
  currency = "BDT",
}: InvoiceModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Prevent body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // const handlePrint = useCallback(() => {
  //   const styleEl = document.createElement("style");
  //   styleEl.id = "__invoice-print-styles";
  //   styleEl.textContent = PRINT_STYLES;
  //   document.head.appendChild(styleEl);
  //   window.print();
  //   setTimeout(() => {
  //     document.getElementById("__invoice-print-styles")?.remove();
  //   }, 1000);
  // }, []);

  if (!open) return null;

  const {
    invoiceNumber,
    company,
    customer,
    order,
    items,
    subtotal,
    discountAmount,
    taxAmount,
    shippingCharge,
    grandTotal,
    paidAmount,
    dueAmount,
    status,
    paymentMethod,
    issuedAt,
    deliveryDate,
    note,
  } = invoice;

  const statusCfg = invoiceStatusConfig[status];
  const orderStatusCfg = orderStatusConfig[order.order_status];
  const fmt = (n: number) => formatCurrency(n, currency);

  const modal = (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm overflow-y-auto p-4 py-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${invoiceNumber}`}
    >
      <div
        ref={scrollRef}
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl shadow-black/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Toolbar ─────────────────────────────────────────────────────── */}
        <div className="no-print flex items-center justify-between gap-3 px-5 py-3 bg-slate-50 border-b border-slate-100">
          <p className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
            Invoice Preview
          </p>
          <div className="flex items-center gap-2">
            {/* <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-400 px-3 py-1.5 rounded-lg transition-all"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" rx="1" />
              </svg>
              Print / PDF
            </button> */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-all"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Invoice Content ──────────────────────────────────────────────── */}
        <div id="invoice-print-zone">
          {/* Header */}
          <div className="bg-slate-900 px-8 py-7 flex justify-between items-start gap-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                {company.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={company.logo}
                    alt={company.company_name}
                    className="h-8 w-auto object-contain"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold text-sm">
                    {company.company_name.charAt(0)}
                  </div>
                )}
                <h2 className="text-white font-semibold text-xl tracking-tight">
                  {company.company_name}
                </h2>
              </div>
              <p className="text-slate-400 text-[12px] mt-2 leading-relaxed">
                {company.address}
              </p>
              <p className="text-slate-400 text-[12px]">
                {company.phone} &nbsp;·&nbsp; {company.company_email}
              </p>
              {company.domain && (
                <p className="text-slate-500 text-[11px] mt-1">
                  {company.domain}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="text-slate-500 text-[10px] uppercase tracking-[3px] mb-1">
                Invoice
              </p>
              <p className="text-white font-mono font-semibold text-lg">
                #{invoiceNumber}
              </p>
              <div className="mt-3 flex flex-col items-end gap-1.5">
                <Badge className={statusCfg.className}>
                  {statusCfg.label}
                </Badge>
                <Badge className={`${orderStatusCfg.className} border-0`}>
                  Order: {orderStatusCfg.label}
                </Badge>
                <Badge className="bg-white/10 text-slate-300 border-0">
                  {getPaymentMethodLabel(paymentMethod)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Meta bar */}
          <div className="flex flex-wrap gap-x-8 gap-y-2 px-8 py-3 bg-slate-800 border-b border-slate-700">
            {(
              [
                ["Issued", formatDate(issuedAt)],
                ["Order", `#${order.order_number}`],
                [
                  "Delivery",
                  deliveryDate ? formatDate(deliveryDate) : "TBD",
                ],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-500">
                  {k}
                </span>
                <span className="text-[12px] text-slate-300 font-medium font-mono">
                  {v}
                </span>
              </div>
            ))}
          </div>

          {/* Body */}
          <div className="px-8 py-6 space-y-6">
            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Customer */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <SectionTitle icon={<UserIcon />}>Customer</SectionTitle>
                <div className="space-y-0">
                  <InfoRow label="Name" value={customer.name} />
                  <InfoRow label="Phone" value={customer.phone} mono />
                  <InfoRow label="Email" value={customer.email} />
                  {customer.due > 0 && (
                    <InfoRow
                      label="Outstanding"
                      value={
                        <span className="text-rose-600 font-semibold">
                          {fmt(customer.due)}
                        </span>
                      }
                    />
                  )}
                </div>
              </div>

              {/* Shipping */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <SectionTitle icon={<PinIcon />}>Delivery Address</SectionTitle>
                <div className="space-y-0">
                  <InfoRow
                    label="Recipient"
                    value={order.shipping_address.name}
                  />
                  <InfoRow
                    label="Phone"
                    value={order.shipping_address.phone}
                    mono
                  />
                  <InfoRow
                    label="Address"
                    value={order.shipping_address.address}
                  />
                  <InfoRow label="City" value={order.shipping_address.city} />
                  <InfoRow label="ZIP" value={order.shipping_address.zip} />
                </div>
              </div>

              {/* Order */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <SectionTitle icon={<TruckIcon />}>Order Info</SectionTitle>
                <div className="space-y-0">
                  <InfoRow
                    label="Order #"
                    value={`#${order.order_number}`}
                    mono
                  />
                  <InfoRow
                    label="Placed"
                    value={formatDate(order.createdAt)}
                  />
                  <InfoRow
                    label="Order Status"
                    value={
                      <Badge
                        className={`${orderStatusCfg.className} border-0 text-[10px]`}
                      >
                        {orderStatusCfg.label}
                      </Badge>
                    }
                  />
                  <InfoRow
                    label="Payment"
                    value={getPaymentMethodLabel(paymentMethod)}
                  />
                </div>
              </div>
            </div>

            {/* Products Table */}
            <div>
              <SectionTitle icon={<BagIcon />}>Products</SectionTitle>
              <div className="rounded-xl overflow-hidden border border-slate-100">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="bg-slate-900 text-left">
                      <th className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-4 py-3 w-6">
                        #
                      </th>
                      <th className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-4 py-3">
                        Product
                      </th>
                      <th className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-4 py-3 text-center">
                        Qty
                      </th>
                      <th className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-4 py-3 text-right">
                        Unit Price
                      </th>
                      <th className="text-[10px] uppercase tracking-widest text-slate-400 font-medium px-4 py-3 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => (
                      <tr
                        key={`${item.sku}-${idx}`}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-400 text-[11px]">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {item.sku}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-slate-600">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600">
                          {fmt(item.unit_price)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-slate-800">
                          {fmt(item.total_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals + Payment Detail */}
            <div className="flex flex-col sm:flex-row gap-4 items-end justify-end">
              {/* Payment Detail */}
              {/* <div className="flex-1 w-full">
                <SectionTitle icon={<CardIcon />}>Payment</SectionTitle>
                <PaymentDetailBlock invoice={invoice} currency={currency} />
              </div> */}

              {/* Totals */}
              <div className="w-full sm:w-72 bg-slate-50 border border-slate-100 rounded-xl p-4">
                <SectionTitle icon={<ReceiptIcon />}>Summary</SectionTitle>
                <div className="space-y-1">
                  <div className="flex justify-between text-[12.5px] text-slate-500 py-1 border-b border-dashed border-slate-200">
                    <span>Subtotal</span>
                    <span className="font-mono">{fmt(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[12.5px] text-rose-500 py-1 border-b border-dashed border-slate-200">
                      <span>Discount</span>
                      <span className="font-mono">-{fmt(discountAmount)}</span>
                    </div>
                  )}
                  {shippingCharge > 0 && (
                    <div className="flex justify-between text-[12.5px] text-slate-500 py-1 border-b border-dashed border-slate-200">
                      <span>Shipping</span>
                      <span className="font-mono">{fmt(shippingCharge)}</span>
                    </div>
                  )}
                  {taxAmount > 0 && (
                    <div className="flex justify-between text-[12.5px] text-slate-500 py-1 border-b border-dashed border-slate-200">
                      <span>Tax / VAT</span>
                      <span className="font-mono">{fmt(taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[14px] font-semibold text-slate-900 pt-2">
                    <span>Grand Total</span>
                    <span className="font-mono">{fmt(grandTotal)}</span>
                  </div>
                  {paidAmount > 0 && (
                    <div className="flex justify-between text-[12px] text-emerald-600 pt-1">
                      <span>Paid</span>
                      <span className="font-mono">{fmt(paidAmount)}</span>
                    </div>
                  )}
                  {dueAmount > 0 && (
                    <div className="flex justify-between text-[13px] font-semibold text-rose-600 pt-0.5">
                      <span>Due</span>
                      <span className="font-mono">{fmt(dueAmount)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Note */}
            {/* {note && (
              <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                <p className="text-[10px] uppercase tracking-widest text-amber-600 font-semibold mb-1">
                  Note
                </p>
                <p className="text-[12.5px] text-amber-800 leading-relaxed">
                  {note}
                </p>
              </div>
            )} */}

            {/* Footer */}
            <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
              <p className="text-[11px] text-slate-400 leading-relaxed max-w-[60%]">
                This invoice is system-generated and valid without a physical
                signature. For queries, contact us within 48 hours of delivery.
              </p>
              <p className="text-[13px] font-semibold text-slate-300 tracking-wide">
                {company.company_name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modal, document.body)
    : null;
}

// ─── Inline Icons (no deps) ───────────────────────────────────────────────────

function UserIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M12 22s-8-4.5-8-11.8A8 8 0 0120 10.2C20 17.5 12 22 12 22z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function TruckIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" />
      <rect x="9" y="11" width="14" height="10" rx="2" />
      <circle cx="12" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}
function CardIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="1" y="4" width="22" height="16" rx="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  );
}
function ReceiptIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
    </svg>
  );
}