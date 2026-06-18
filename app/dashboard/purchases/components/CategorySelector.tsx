"use client";

import { useRef, useEffect } from "react";
import { ICategory } from "@/lib/redux/types/category.type";

interface Props {
  value: string;
  categoryTree: ICategory[];
  open: boolean;
  onOpen: (open: boolean) => void;
  onSelect: (category: ICategory) => void;
  onChange: (value: string) => void;
}

export default function CategorySelector({
  value,
  categoryTree,
  open,
  onOpen,
  onSelect,
  onChange,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOpen]);

  const filtered = value.trim()
    ? categoryTree.filter((c) =>
        (c.fullPath || c.name).toLowerCase().includes(value.toLowerCase())
      )
    : categoryTree;

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-gray-600 mb-1">
        Category <span className="text-red-400">*</span>
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          onOpen(true);
        }}
        onFocus={() => onOpen(true)}
        className="w-full border border-gray-200 text-gray-700 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
        placeholder="Search or select category"
      />

      {open && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {categoryTree.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-gray-400">Loading categories...</div>
          ) : filtered.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-gray-400">No categories found</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onOpen(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-[#317c69]/5 transition-colors border-b border-gray-50 last:border-0 flex items-center gap-2"
              >
                <span className="text-gray-300 text-xs">📁</span>
                <span className="text-sm text-gray-700">{item.fullPath || item.name}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}