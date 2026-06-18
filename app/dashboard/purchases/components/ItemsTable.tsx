"use client";

import Image from "next/image";
import { PurchaseItem } from "@/lib/redux/types/purchase.type";

interface Props {
  items: PurchaseItem[];
  onRemove: (index: number) => void;
}

export default function ItemsTable({ items, onRemove }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <table className="min-w-full divide-y divide-gray-100 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {["Product", "Color", "Size", "Qty", "Unit Price", "Total", "Images", ""].map(
              (h) => (
                <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 bg-white">
          {items.map((item, idx) => (
            <tr key={idx} className="hover:bg-gray-50 transition-colors">
              <td className="px-3 py-2.5 font-medium text-gray-800">{item.product_name}</td>
              <td className="px-3 py-2.5 text-gray-500">{item.color || "—"}</td>
              <td className="px-3 py-2.5 text-gray-500">{item.size || "—"}</td>
              <td className="px-3 py-2.5 text-gray-700 font-medium">{item.quantity}</td>
              <td className="px-3 py-2.5 text-gray-700">৳{item.unit_price.toLocaleString()}</td>
              <td className="px-3 py-2.5 font-semibold text-gray-800">
                ৳{(item.unit_price * item.quantity).toLocaleString()}
              </td>
              <td className="px-3 py-2.5">
                {item.images.length > 0 && (
                  <div className="flex gap-1 items-center">
                    {item.images.slice(0, 2).map((img, i) => (
                      <Image
                      loading="lazy"
                        key={i}
                        src={img}
                        alt=""
                        width={24}
                        height={24}
                        className="w-7 h-7 object-cover rounded-md border border-gray-200"
                      />
                    ))}
                    {item.images.length > 2 && (
                      <span className="text-xs text-gray-400 ml-0.5">+{item.images.length - 2}</span>
                    )}
                  </div>
                )}
              </td>
              <td className="px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => onRemove(idx)}
                  className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50">
          <tr>
            <td colSpan={4} className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase">
              Total:
            </td>
            <td colSpan={3} className="px-3 py-2.5 font-bold text-gray-800">
              ৳{items.reduce((s, i) => s + i.unit_price * i.quantity, 0).toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}