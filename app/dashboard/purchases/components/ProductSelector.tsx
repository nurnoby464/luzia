"use client";

import { useRef, useEffect, useState } from "react";
import { IProduct } from "@/lib/redux/types/product.type"; // adjust path

interface Props {
  value: string;
  products: IProduct[];
  onSelect: (product: IProduct) => void;
  onChange: (value: string) => void;
}

export default function ProductSelector({ value, products, onSelect, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-gray-600 mb-1">
        Product <span className="text-red-400">*</span>
      </label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="w-full border border-gray-200 text-gray-700 rounded-lg px-2 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
          placeholder="Type or select product"
        />
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
        >
          <svg className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-gray-400">
              No match. You can use a custom product name.
            </div>
          ) : (
            filtered.map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() => {
                  onSelect(product);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-[#317c69]/5 transition-colors border-b border-gray-50 last:border-0"
              >
                <p className="text-sm font-medium text-gray-800 capitalize">{product.name}</p>
                <p className="text-xs text-gray-400 font-mono">SKU: {product.sku}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}