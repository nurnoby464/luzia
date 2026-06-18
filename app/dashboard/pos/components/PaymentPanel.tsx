"use client";

import {
  Tag, CreditCard, Smartphone, Banknote, Clock, Receipt,
} from "lucide-react";
import type { PaymentMethod } from "../types/pos.types";
import { fmtBDT } from "../utils/pos.utils";

// ─── Props ────────────────────────────────────────────────────────────────────

interface PaymentPanelProps {
  hasItems: boolean;
  grossAmount: number;
  discountTotal: number;
  netAmount: number;
  paidAmount: number;
  changeAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  paidInput: string;
  note: string;
  discount: string;
  loading: boolean;
  onPaymentMethodChange: (m: PaymentMethod) => void;
  onPaidInputChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onDiscountChange: (v: string) => void;
  onCharge: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PAYMENT_METHODS: PaymentMethod[] = ["cash", "card", "mobile_banking", "credit"];

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: "Cash",
  card: "Card",
  mobile_banking: "bKash/Nagad",
  credit: "Credit",
};

const PAYMENT_ICON: Record<PaymentMethod, React.ReactNode> = {
  cash: <Banknote size={13} />,
  card: <CreditCard size={13} />,
  mobile_banking: <Smartphone size={13} />,
  credit: <Clock size={13} />,
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function PaymentPanel({
  hasItems,
  grossAmount,
  discountTotal,
  netAmount,
  paidAmount,
  changeAmount,
  dueAmount,
  paymentMethod,
  paidInput,
  note,
  discount,
  loading,
  onPaymentMethodChange,
  onPaidInputChange,
  onNoteChange,
  onDiscountChange,
  onCharge,
}: PaymentPanelProps) {
  const chargeDisabled =
    !hasItems ||
    loading ||
    (paymentMethod === "cash" && paidInput !== "" && paidAmount < netAmount);

  return (
    <>
      {/* Totals + extra discount */}
      {hasItems && (
        <div className="px-4 py-3 border-t border-stone-100 space-y-2 text-xs">
          <div className="flex justify-between text-stone-500">
            <span>Subtotal</span>
            <span>{fmtBDT(grossAmount)}</span>
          </div>
          {discountTotal > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount</span>
              <span className="text-black">-{fmtBDT(discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-stone-900 text-sm border-t border-stone-100 pt-2">
            <span>Total</span>
            <span>{fmtBDT(netAmount)}</span>
          </div>

          {/* Extra discount input */}
          <div className="flex items-center gap-2 pt-1">
            <Tag size={12} className="text-stone-400 shrink-0" />
            <input
              type="number"
              value={discount}
              onChange={(e) => onDiscountChange(e.target.value)}
              placeholder="Extra discount (৳)"
              className="flex-1 bg-stone-50 border text-black border-stone-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-stone-400"
            />
          </div>
        </div>
      )}

      {/* Payment method */}
      <div className="px-4 py-3 border-t border-stone-100">
        <p className="text-xs text-stone-400 mb-2">Payment method</p>
        <div className="grid grid-cols-2 gap-1.5">
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m}
              onClick={() => onPaymentMethodChange(m)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs border transition-all ${
                paymentMethod === m
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400"
              }`}
            >
              {PAYMENT_ICON[m]} {PAYMENT_LABEL[m]}
            </button>
          ))}
        </div>

        {/* Cash received input */}
        {paymentMethod === "cash" && hasItems && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2">
              <Banknote size={13} className="text-stone-400 shrink-0" />
              <input
                type="number"
                value={paidInput}
                onChange={(e) => onPaidInputChange(e.target.value)}
                placeholder={`Amount received (min ৳${netAmount})`}
                className="bg-transparent outline-none text-xs flex-1 text-stone-800 placeholder:text-stone-400"
              />
            </div>
            {paidAmount > 0 && (
              <div className="flex justify-between text-xs px-1">
                {changeAmount > 0 ? (
                  <span className="text-emerald-600 font-medium">
                    Change: {fmtBDT(changeAmount)}
                  </span>
                ) : dueAmount > 0 ? (
                  <span className="text-amber-600 font-medium">
                    Due: {fmtBDT(dueAmount)}
                  </span>
                ) : (
                  <span className="text-emerald-600 font-medium">Exact amount ✓</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Note */}
        <input
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Sale note (optional)"
          className="mt-2 w-full bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-stone-400 placeholder:text-stone-400"
        />
      </div>

      {/* Charge button */}
      <div className="px-4 pb-4 pt-1">
        <button
          onClick={onCharge}
          disabled={chargeDisabled}
          className="w-full flex items-center justify-center gap-2 py-3 bg-stone-900 text-white rounded-xl text-sm font-medium hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {loading ? (
            <span className="animate-spin">⟳</span>
          ) : (
            <>
              <Receipt size={15} />
              Charge {hasItems ? fmtBDT(netAmount) : ""} & Print
            </>
          )}
        </button>
      </div>
    </>
  );
}