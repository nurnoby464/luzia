"use client";

import { useState } from "react";
import { X, User, Phone, AlertCircle, UserPlus } from "lucide-react";
import type { ICustomerResult } from "../types/pos.types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CreateCustomerModalProps {
  onClose: () => void;
  onCustomerCreated: (customer: ICustomerResult) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CreateCustomerModal({
  onClose,
  onCustomerCreated,
}: CreateCustomerModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) { setError("Name is required"); return; }
    if (!phone.trim()) { setError("Phone number is required"); return; }

    const phoneRegex = /^01[3-9]\d{8}$/;
    if (!phoneRegex.test(phone.trim())) {
      setError("Enter a valid Bangladesh phone number (11 digits, starting with 01)");
      return;
    }

    setLoading(true);
    setError("");

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 600));

    const newCustomer: ICustomerResult = {
      _id: `c${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
    };

    onCustomerCreated(newCustomer);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div>
            <p className="text-base font-semibold text-stone-900">Create new customer</p>
            <p className="text-xs text-stone-400 mt-0.5">Add customer to your directory</p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-lg hover:bg-stone-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name field */}
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Full name <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus-within:border-stone-400 transition-colors">
              <User size={15} className="text-stone-400 shrink-0" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sumaiya Akter"
                className="bg-transparent outline-none text-sm text-stone-800 placeholder:text-stone-400 flex-1"
                autoFocus
              />
            </div>
          </div>

          {/* Phone field */}
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">
              Phone number <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus-within:border-stone-400 transition-colors">
              <Phone size={15} className="text-stone-400 shrink-0" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="bg-transparent outline-none text-sm text-stone-800 placeholder:text-stone-400 flex-1"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 p-2 rounded-lg">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-600 hover:bg-stone-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-stone-900 text-white rounded-xl text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <span className="animate-spin">⟳</span>
              ) : (
                <>
                  <UserPlus size={15} />
                  Create customer
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}