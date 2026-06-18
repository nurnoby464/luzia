"use client";

import { generatePurchaseInvoicePDF } from "@/lib/healper/generatePurchaseInvoicePDF";
import { useAppSelector } from "@/lib/redux/hook";
import { selectCompany } from "@/lib/redux/slices/authSlice";
import { Purchase } from "@/lib/redux/types/purchase.type";

interface Props {
  purchase: Purchase;
  onClose: () => void;
}

export default function PurchaseInvoiceModal({ purchase, onClose }: Props) {
  const company = useAppSelector(selectCompany);

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[95dvh] sm:max-h-[90vh] flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-5 rounded-full bg-black" />
            <p className="text-sm font-bold text-black uppercase tracking-widest">
              Purchase Invoice
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <svg
              className="w-4 h-4"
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 sm:px-10 py-8 space-y-7">
            {/* Company + Date */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-black tracking-tight capitalize">
                  {company?.company_name}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  {company?.company_email}
                </p>
                <p className="text-xs text-gray-400">{company?.phone}</p>
              </div>
              <div className="text-right flex-shrink-0 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Date
                </p>
                <p className="text-sm font-bold text-black mt-1">
                  {new Date(purchase.purchase_date).toLocaleDateString(
                    "en-GB",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    },
                  )}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(purchase.purchase_date).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    },
                  )}
                </p>
              </div>
            </div>

            {/* Vendor */}
            <div className="flex items-start gap-6 bg-gray-50 border border-gray-100 rounded-xl px-5 py-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Vendor
                </p>
                <p className="text-sm font-bold text-black">
                  {purchase?.vendor_id?.name}
                </p>
                {purchase?.vendor_id?.phone && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {purchase?.vendor_id?.phone}
                  </p>
                )}
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  Status
                </p>
                <span
                  className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full capitalize border ${
                    purchase.status === "paid"
                      ? "bg-black text-white border-black"
                      : purchase.status === "partial"
                        ? "bg-gray-100 text-gray-600 border-gray-300"
                        : "bg-white text-gray-400 border-gray-200"
                  }`}
                >
                  {purchase.status}
                </span>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Items
              </p>
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-black text-white">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                        Item
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                        Qty
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                        Unit Price
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchase?.items?.map((item, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td className="px-4 py-3 pr-4">
                          <p className="font-semibold text-black text-sm">
                            {item.product_name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            {item.color && (
                              <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                                <span
                                  className="w-2 h-2 rounded-full border border-gray-200 flex-shrink-0"
                                  style={{ backgroundColor: item.color }}
                                />
                                {item.color}
                              </span>
                            )}
                            {item.size && (
                              <span className="text-xs text-gray-400 border-l border-gray-200 pl-2">
                                {item.size}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600 font-medium">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-500 whitespace-nowrap">
                          ৳{item.unit_price.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-black whitespace-nowrap">
                          ৳{(item.unit_price * item.quantity).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-full sm:w-72 border border-gray-100 rounded-xl overflow-hidden">
                <div className="flex justify-between items-center px-5 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Subtotal
                  </span>
                  <span className="text-sm font-semibold text-black">
                    ৳{purchase?.total_amount?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center px-5 py-3 bg-white border-b border-gray-100">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Paid
                  </span>
                  <span className="text-sm font-semibold text-black">
                    ৳{purchase?.paid_amount?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center px-5 py-3.5 bg-black">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Due
                  </span>
                  <span className="text-base font-black text-white">
                    ৳{purchase?.due_amount?.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Note */}
            {purchase.note && (
              <div className="bg-gray-50 border border-gray-100 rounded-xl px-5 py-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Note
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {purchase.note}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => generatePurchaseInvoicePDF(purchase, company)}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-gray-800 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
