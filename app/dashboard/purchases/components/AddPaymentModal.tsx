"use client";

import { useState } from "react";
import { Purchase, UpdatePaymentPayload } from "@/lib/redux/types/purchase.type";

interface Props {
  purchase: Purchase;
  onClose: () => void;
  onSave: (data: UpdatePaymentPayload) => void;
}

export default function AddPaymentModal({ purchase, onClose, onSave }: Props) {
  const [method, setMethod] = useState<"cash" | "online" | null>(null);
  const [amount, setAmount] = useState("");

  const due = purchase?.due_amount ?? 0;
  const parsedAmount = parseFloat(amount);
  const isValidAmount =
    !isNaN(parsedAmount) && parsedAmount > 0 && parsedAmount <= due;
  const canSave = method === "cash" && isValidAmount;

  const handleSave = () => {
    if (canSave) onSave({ paid_amount: parsedAmount, paymentMethod: "cash" ,purchaseId:purchase._id});
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[95dvh] sm:max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-800">
              Add Payment
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {purchase?.vendor_id?.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date(purchase.purchase_date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
              {" · "}
              {new Date(purchase.purchase_date).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Items */}
          <div className="bg-gray-50 rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-100/60">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Items
              </p>
            </div>
            <div className="divide-y divide-gray-100 max-h-32 overflow-y-auto">
              {purchase?.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-2.5 gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {item.product_name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <p className="text-xs text-gray-400">
                        Qty: {item.quantity}
                      </p>
                      {item.color && (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-white border border-gray-200 rounded-md px-1.5 py-0.5">
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.color}
                        </span>
                      )}
                      {item.size && (
                        <span className="text-xs text-gray-500 bg-white border border-gray-200 rounded-md px-1.5 py-0.5">
                          {item.size}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end flex-shrink-0">
                    <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">
                      ৳{(item.unit_price * item.quantity).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 whitespace-nowrap">
                      ৳{item.unit_price.toLocaleString()} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Summary */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              {
                label: "Total",
                value: purchase?.total_amount,
                cls: "text-gray-800",
                bg: "bg-gray-50 border-gray-100",
              },
              {
                label: "Paid",
                value: purchase?.paid_amount,
                cls: "text-emerald-600",
                bg: "bg-emerald-50 border-emerald-100",
              },
              {
                label: "Due",
                value: purchase?.due_amount,
                cls: "text-red-500",
                bg: "bg-red-50 border-red-100",
              },
            ].map(({ label, value, cls, bg }) => (
              <div
                key={label}
                className={`${bg} border rounded-xl p-3 text-center`}
              >
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <p
                  className={`text-sm sm:text-base font-bold ${cls} tabular-nums`}
                >
                  ৳{value?.toLocaleString() ?? "0"}
                </p>
              </div>
            ))}
          </div>

          {/* Payment Method */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-3">
              <MethodButton
                active={method === "cash"}
                onClick={() => setMethod("cash")}
                activeColor="border-[#317c69] bg-[#317c69]/5"
                iconBg={method === "cash" ? "bg-[#317c69]" : "bg-gray-100"}
                label="Cash"
                labelColor={
                  method === "cash" ? "text-[#317c69]" : "text-gray-600"
                }
                icon={
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"
                  />
                }
              />
              <MethodButton
                active={method === "online"}
                onClick={() => setMethod("online")}
                activeColor="border-amber-400 bg-amber-50/50"
                iconBg={method === "online" ? "bg-amber-400" : "bg-gray-100"}
                label="Online"
                labelColor={
                  method === "online" ? "text-amber-600" : "text-gray-600"
                }
                icon={
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                }
              />
            </div>
          </div>

          {/* Cash Input */}
          {method === "cash" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Payment Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm select-none">
                  ৳
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  min={1}
                  max={due}
                  className="w-full pl-8 pr-4 py-3 text-sm font-medium text-gray-800 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition-all"
                />
              </div>
              {amount && !isValidAmount && (
                <p className="text-xs text-red-400">
                  {parsedAmount > due
                    ? `Amount cannot exceed ৳${due.toLocaleString()}`
                    : "Please enter a valid amount"}
                </p>
              )}
              <p className="text-xs text-gray-400">
                Maximum payable: ৳{due.toLocaleString()}
              </p>
            </div>
          )}

          {/* Online Warning */}
          {method === "online" && (
            <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/40 rounded-full -translate-y-8 translate-x-8 pointer-events-none" />
              <div className="relative flex gap-3">
                <div className="flex-shrink-0 w-9 h-9 bg-amber-100 border border-amber-200 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-700">
                    Coming Soon
                  </p>
                  <p className="text-xs text-amber-600/80 mt-0.5 leading-relaxed">
                    Online payment integration is under development. bKash,
                    Nagad, and card support will be available in a future
                    update. Stay tuned!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm cursor-pointer font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="px-5 py-2 text-sm font-semibold text-white cursor-pointer bg-[#317c69] rounded-lg hover:bg-[#276457] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Payment
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface MethodButtonProps {
  active: boolean;
  onClick: () => void;
  activeColor: string;
  iconBg: string;
  label: string;
  labelColor: string;
  icon: React.ReactNode;
}

function MethodButton({
  active,
  onClick,
  activeColor,
  iconBg,
  label,
  labelColor,
  icon,
}: MethodButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 cursor-pointer rounded-xl border-2 transition-all ${
        active ? activeColor : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${iconBg}`}
      >
        <svg
          className={`w-4 h-4 transition-colors ${active ? "text-white" : "text-gray-500"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {icon}
        </svg>
      </div>
      <span className={`text-sm font-semibold transition-colors ${labelColor}`}>
        {label}
      </span>
    </button>
  );
}
