"use client";

import { useRef } from "react";
import { CheckCircle, Printer } from "lucide-react";
import type { ISaleReceipt, ICustomerResult } from "../types/pos.types";
import { fmtBDT, attrLabel } from "../utils/pos.utils";
import { useAppSelector } from "@/lib/redux/hook";
import { selectCompany } from "@/lib/redux/slices/authSlice";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ReceiptModalProps {
  sale: ISaleReceipt;
  customer: ICustomerResult | null;
  onClose: () => void;
  onNewSale: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ReceiptModal({
  sale,
  customer,
  onClose,
  onNewSale,
}: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = receiptRef.current?.innerHTML;
    if (!content) return;
    const win = window.open("", "_blank", "width=400,height=600");
    if (!win) return;
    win.document.write(`
      <html><head><title>Receipt - ${sale.saleCode}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Courier New', monospace; font-size: 12px; width: 80mm; padding: 8px; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .divider { border-top: 1px dashed #000; margin: 6px 0; }
        .row { display: flex; justify-content: space-between; margin: 2px 0; }
        .item-name { font-weight: bold; margin-top: 4px; }
        .item-detail { color: #555; font-size: 11px; }
        .total-row { font-weight: bold; font-size: 13px; }
        @media print { body { margin: 0; } }
      </style></head><body>${content}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const d = sale.saleDate;
  const dateStr = d.toLocaleDateString("en-BD", { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = d.toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" });

  const itemDiscountTotal = sale.items.reduce((sum, item) => sum + item.discount_amount, 0);
  const extraDiscount = sale.discountTotal - itemDiscountTotal;
  const company = useAppSelector(selectCompany)

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Success header */}
        <div className="bg-stone-900 px-6 py-5 text-center">
          <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle size={24} className="text-white" />
          </div>
          <p className="text-white font-semibold">Sale complete!</p>
          <p className="text-stone-400 text-xs mt-1">{sale.saleCode}</p>
        </div>

        {/* Receipt body — used for printing */}
        <div ref={receiptRef} className="p-5">
          <div className="center bold" style={{ fontSize: 14, color: "#444" }}>{company?.company_name}</div>
          <div className="center" style={{ fontSize: 11, color: "#444", marginTop: 2 }}>Fashion Store</div>
          <div style={{ borderTop: "1px dashed #ccc", margin: "8px 0" }} />

          {/* Meta */}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 2 }}>
            <span style={{ color: "#444" }}>{dateStr} {timeStr}</span>
            <span style={{ color: "#444" }}>{sale.saleCode}</span>
          </div>
          {customer?.name && (
            <div style={{ fontSize: 11, color: "#444", marginBottom: 4 }}>
              Customer: {customer.name} {customer.phone ? `· ${customer.phone}` : ""}
            </div>
          )}

          <div style={{ borderTop: "1px dashed #ccc", margin: "8px 0" }} />

          {/* Items */}
          {sale.items.map((item, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: "bold", fontSize: 12, color: "#444" }}>{item.productName}</div>
              <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>
                {attrLabel(item.attributes)} · {item.sku}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 4, color: "#444" }}>
                <span>{item.quantity} × {fmtBDT(item.sellingPrice)}</span>
                <span style={{ fontWeight: "bold", color: "#444" }}>{fmtBDT(item.sellingPrice * item.quantity)}</span>
              </div>
              {item.discount_amount > 0 && (
                <div style={{ display: "flex", justifyContent: "flex-end", fontSize: 10, marginTop: 2 }}>
                  <span style={{ color: "#444" }}>Discount: -{fmtBDT(item.discount_amount)}</span>
                </div>
              )}
            </div>
          ))}

          <div style={{ borderTop: "1px dashed #ccc", margin: "8px 0" }} />

          {/* Totals */}
          <div style={{ marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: "#444" }}>Subtotal</span>
              <span style={{ color: "#444" }}>{fmtBDT(sale.grossAmount)}</span>
            </div>

            {itemDiscountTotal > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: "#444" }}>Item Discounts</span>
                <span style={{ color: "#444" }}>-{fmtBDT(itemDiscountTotal)}</span>
              </div>
            )}

            {extraDiscount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: "#444" }}>Extra Discount</span>
                <span style={{ color: "#444" }}>-{fmtBDT(extraDiscount)}</span>
              </div>
            )}

            {sale.discountTotal > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4, borderTop: "1px dotted #eee", paddingTop: 4 }}>
                <span style={{ color: "#444" }}>Total Discount</span>
                <span style={{ color: "#444", fontWeight: "bold" }}>-{fmtBDT(sale.discountTotal)}</span>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: "bold", borderTop: "1px solid #000", paddingTop: 8, marginTop: 4 }}>
              <span style={{ color: "#444" }}>TOTAL</span>
              <span style={{ color: "#444" }}>{fmtBDT(sale.netAmount)}</span>
            </div>
          </div>

          {/* Payment */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: "#444" }}>Payment Method</span>
              <span style={{ textTransform: "capitalize", color: "#444" }}>
                {sale.paymentMethod.replace(/_/g, " ")}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: "#444" }}>Amount Paid</span>
              <span style={{ color: "#444" }}>{fmtBDT(sale.paidAmount)}</span>
            </div>
            {sale.changeAmount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: "#444" }}>Change</span>
                <span style={{ color: "#16a34a" }}>{fmtBDT(sale.changeAmount)}</span>
              </div>
            )}
            {sale.dueAmount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: "#e53e3e" }}>Due Amount</span>
                <span style={{ color: "#e53e3e", fontWeight: "bold" }}>{fmtBDT(sale.dueAmount)}</span>
              </div>
            )}
          </div>

          {/* Note */}
          {sale.note && (
            <div style={{ marginTop: 12, fontSize: 10, color: "#444", borderTop: "1px dashed #ccc", paddingTop: 8 }}>
              Note: {sale.note}
            </div>
          )}

          {/* Footer */}
          <div style={{ borderTop: "1px dashed #ccc", margin: "12px 0 4px", textAlign: "center", fontSize: 10, color: "#444" }}>
            Thank you for shopping at {company?.company_name}!
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-stone-200 rounded-xl text-sm text-stone-700 hover:bg-stone-50 transition-colors"
          >
            <Printer size={15} /> Print receipt
          </button>
          <button
            onClick={onNewSale}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-stone-900 text-white rounded-xl text-sm hover:bg-stone-800 transition-colors"
          >
            New sale
          </button>
        </div>
      </div>
    </div>
  );
}