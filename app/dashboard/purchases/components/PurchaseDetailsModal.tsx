"use client";

import { Purchase } from "@/lib/redux/types/purchase.type";

interface Props {
  purchase: Purchase;
  onClose: () => void;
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

export default function PurchaseDetailsModal({ purchase, onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Purchase Details</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date(purchase.purchase_date).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${getStatusBadge(purchase.status)}`}>
              {purchase.status}
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Vendor Info */}
          <section>
            <SectionTitle>Vendor Information</SectionTitle>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
              <InfoRow label="Vendor Name" value={purchase?.vendor_id?.name} />
              <InfoRow label="Phone Number" value={purchase?.vendor_id?.phone} />
            </div>
          </section>

          {/* Items Table */}
          <section>
            <SectionTitle>Items Purchased</SectionTitle>
            <div className="mt-3 border border-gray-100 rounded-xl overflow-hidden">
              <table className="min-w-full divide-y divide-gray-100 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Product", "SKU", "Color", "Size", "Qty", "Unit Price", "Selling Price", "Total"].map(
                      (h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {purchase?.items?.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{item?.product_name}</td>
                      <td className="px-4 py-3 text-gray-400 font-mono text-xs">{item?.sku || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{item.color || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{item.size || "—"}</td>
                      <td className="px-4 py-3 text-gray-800 font-medium">{item.quantity}</td>
                      <td className="px-4 py-3 text-gray-800">৳{item.unit_price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-800">৳{item.selling_price.toLocaleString()}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        ৳{(item.unit_price * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={7} className="px-4 py-3 text-right font-semibold text-gray-700 text-sm">
                      Total Amount:
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-900 text-sm">
                      ৳{purchase?.total_amount.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Payment Summary */}
          <section>
            <SectionTitle>Payment Summary</SectionTitle>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <PaymentCard label="Total Amount" value={purchase?.total_amount} color="gray" />
              <PaymentCard label="Paid Amount" value={purchase?.paid_amount} color="emerald" />
              <PaymentCard label="Due Amount" value={purchase?.due_amount} color="red" />
            </div>
          </section>

          {/* Note */}
          {purchase.note && (
            <section>
              <SectionTitle>Note</SectionTitle>
              <p className="mt-3 text-sm text-gray-600 bg-gray-50 rounded-xl p-4 border border-gray-100">
                {purchase.note}
              </p>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-800 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Small sub-components ──────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
      <span className="w-1 h-4 rounded-full bg-[#317c69] inline-block" />
      {children}
    </h3>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value || "—"}</p>
    </div>
  );
}

function PaymentCard({
  label,
  value,
  color,
}: {
  label: string;
  value?: number;
  color: "gray" | "emerald" | "red";
}) {
  const colors = {
    gray: "text-gray-900",
    emerald: "text-emerald-600",
    red: "text-red-500",
  };
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-xl font-bold ${colors[color]}`}>
        ৳{value?.toLocaleString() ?? "0"}
      </p>
    </div>
  );
}