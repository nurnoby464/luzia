"use client";

import { IVendor } from "@/lib/redux/types/product.type";
import { useRef, useEffect, useState } from "react";

interface Props {
  vendorName: string;
  vendors: IVendor[];
  onChange: (field: { vendorId: string; vendorName: string; vendorPhone: string; vendorEmail: string }) => void;
}

export default function VendorSelector({ vendorName, vendors, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = vendors.filter((v) =>
    v.name.toLowerCase().includes(vendorName.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Vendor Name <span className="text-red-400">*</span>
      </label>
      <input
        type="text"
        value={vendorName}
        onChange={(e) => {
          onChange({ vendorId: "", vendorName: e.target.value, vendorPhone: "", vendorEmail: "" });
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        className="w-full border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
        placeholder="Search or type vendor name"
        required
      />

      {open && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-gray-400">
              No vendor found. You can type a new name.
            </div>
          ) : (
            filtered.map((vendor) => (
              <button
                key={vendor._id}
                type="button"
                onClick={() => {
                  onChange({
                    vendorId: vendor._id,
                    vendorName: vendor.name,
                    vendorPhone: vendor.phone,
                    vendorEmail: vendor.email ?? "",
                  });
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-[#317c69]/5 transition-colors border-b border-gray-50 last:border-0"
              >
                <p className="text-sm font-medium text-gray-800">{vendor.name}</p>
                <p className="text-xs text-gray-400">{vendor.phone} · {vendor.email}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}