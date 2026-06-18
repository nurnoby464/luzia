"use client";

import { Purchase } from "@/lib/redux/types/purchase.type";

interface Props {
  purchases: Purchase[];
  loading: boolean;
  onRowClick: (id: string) => void;
  onAddPayment: (purchase: Purchase) => void;
  onInvoice: (purchase: Purchase) => void;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "paid":
      return "bg-emerald-100 text-emerald-700 border border-emerald-200";
    case "partial":
      return "bg-amber-100 text-amber-700 border border-amber-200";
    default:
      return "bg-red-100 text-red-700 border border-red-200";
  }
};

export default function PurchaseTable({
  purchases,
  loading,
  onRowClick,
  onAddPayment,
  onInvoice
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead>
            <tr className="bg-gray-50">
              {[
                "#",
                "Vendor",
                "Date",
                "Products",
                "Total",
                "Paid",
                "Due",
                "Status",
                "Note",
              ].map((col) => (
                <th
                  key={col}
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
              <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={10} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <div className="w-6 h-6 border-2 border-gray-300 border-t-[#317c69] rounded-full animate-spin" />
                    <span className="text-sm">Loading purchases...</span>
                  </div>
                </td>
              </tr>
            ) : purchases.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <svg
                      className="w-10 h-10 text-gray-200"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-sm font-medium text-gray-500">
                      No purchases yet
                    </p>
                    <p className="text-xs text-gray-400">
                      Click Add Purchase to get started
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              purchases.map((purchase, index) => (
                <tr
                  key={purchase._id}
                  onClick={() => onRowClick(purchase._id)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors group"
                >
                  <td className="px-5 py-3.5 text-sm text-gray-400 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-[#317c69] transition-colors">
                      {purchase?.vendor_id?.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {purchase?.vendor_id?.phone}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500 whitespace-nowrap">
                    <p>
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
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="space-y-0.5">
                      {purchase?.product_ids?.slice(0, 2).map((item, idx) => (
                        <p key={idx} className="text-sm text-gray-600">
                          {item?.name}
                        </p>
                      ))}
                      {purchase?.product_ids?.length > 2 && (
                        <p className="text-xs text-gray-400">
                          +{purchase.product_ids.length - 2} more
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 whitespace-nowrap">
                    ৳{purchase.total_amount?.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-emerald-600 whitespace-nowrap">
                    ৳{purchase.paid_amount?.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-red-500 whitespace-nowrap">
                    ৳{purchase.due_amount?.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full capitalize ${getStatusBadge(purchase.status)}`}
                    >
                      {purchase.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-400 max-w-35 truncate">
                    {purchase.note || <span className="text-gray-200">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onInvoice(purchase);
                          // handle invoice
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800 transition-all shadow-sm"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        Invoice
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddPayment(purchase);
                          // handle add payment
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#317c69] rounded-lg hover:bg-[#276457] transition-all shadow-sm"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        Add Payment
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
