"use client";

import { User, Phone, X, Plus, AlertCircle, UserPlus } from "lucide-react";
import type { ICustomerResult } from "../types/pos.types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CustomerSearchProps {
  customerQuery: string;
  customerResults: ICustomerResult[];
  selectedCustomer: ICustomerResult | null;
  showCustomerDropdown: boolean;
  onSearch: (q: string) => void;
  onSelect: (customer: ICustomerResult) => void;
  onClear: () => void;
  onWalkIn: () => void;
  onCreateNew: () => void;
  onCloseDropdown: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CustomerSearch({
  customerQuery,
  customerResults,
  selectedCustomer,
  showCustomerDropdown,
  onSearch,
  onSelect,
  onClear,
  onWalkIn,
  onCreateNew,
  onCloseDropdown,
}: CustomerSearchProps) {
  const inputValue = selectedCustomer
    ? `${selectedCustomer.name} · ${selectedCustomer.phone}`
    : customerQuery;

  return (
    <div className="px-4 py-3 border-b border-stone-100 relative">
      {/* Input */}
      <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
        <User size={14} className="text-stone-400 shrink-0" />
        <input
          value={inputValue}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Customer phone or name (optional)"
          className="bg-transparent outline-none text-sm text-stone-800 placeholder:text-stone-400 flex-1 min-w-0"
        />
        {(selectedCustomer || customerQuery) && (
          <button onClick={onClear}>
            <X size={13} className="text-stone-400" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showCustomerDropdown && (
        <div className="absolute left-4 right-4 top-full mt-1 z-30 bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden">
          {/* No results */}
          {customerResults.length === 0 && (
            <div className="px-4 py-3 text-xs text-stone-400 flex items-center gap-2">
              <AlertCircle size={13} />
              {`No customer found for "${customerQuery}"`}
            </div>
          )}

          {/* Results */}
          {customerResults.map((c) => (
            <button
              key={c._id}
              onClick={() => onSelect(c)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-stone-50 transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <User size={13} className="text-stone-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-stone-900">{c.name}</p>
                <p className="text-xs text-stone-400 flex items-center gap-1">
                  <Phone size={10} />
                  {c.phone}
                </p>
              </div>
            </button>
          ))}

          {/* Walk-in option (only when there are results) */}
          {customerResults.length > 0 && (
            <button
              onClick={onWalkIn}
              className="w-full px-4 py-2.5 text-sm text-stone-500 hover:bg-stone-50 border-t border-stone-100 text-left flex items-center gap-2"
            >
              <Plus size={13} /> {`Use "${customerQuery}" as walk-in`}
            </button>
          )}

          {/* Create new customer */}
          <button
            onClick={() => { onCloseDropdown(); onCreateNew(); }}
            className="w-full px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 border-t border-stone-100 text-left flex items-center gap-2 bg-stone-50 font-medium"
          >
            <UserPlus size={13} /> Create new customer
          </button>
        </div>
      )}

      {/* Walk-in hint */}
      {!selectedCustomer && !customerQuery && (
        <p className="text-xs text-stone-400 mt-1.5 pl-1">Walk-in customer by default</p>
      )}
    </div>
  );
}