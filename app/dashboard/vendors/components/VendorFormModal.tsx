"use client";

import { useState } from "react";
import Modal from "./Modal";

import { X } from "lucide-react";
import { Vendor, VendorFormData } from "@/lib/redux/types/vendor.types";
import { useAppSelector } from "@/lib/redux/hook";
import { selectVendorSubmitting } from "@/lib/redux/slices/vendorSlice";

export default function VendorFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Vendor | null;
  onClose: () => void;
  onSave: (data: VendorFormData) => void;
}) {
  const isEdit = !!initial;
  const [form, setForm] = useState<VendorFormData>({
    name: initial?.name ?? "",
    phone: initial?.phone ?? "",
    email: initial?.email ?? "",
    address: initial?.address ?? "",
  });
  const [errors, setErrors] = useState<Partial<VendorFormData>>({});
  const vendorSubmitting = useAppSelector(selectVendorSubmitting);

  const set =
    (k: keyof VendorFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((p) => ({ ...p, [k]: e.target.value }));
      if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }));
    };

  const validate = () => {
    const e: Partial<VendorFormData> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.phone.trim()) e.phone = "Phone is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave(form);
  };

  const inputCls = (err?: string) =>
    `w-full rounded-lg border px-3 py-2 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-300 focus:ring-2 ${
      err
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-slate-200 focus:border-slate-400 focus:ring-slate-100"
    }`;

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-800">
            {isEdit ? "Edit Vendor" : "Add Vendor"}
          </h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={set("name")}
              placeholder="Vendor name"
              className={inputCls(errors.name)}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Phone <span className="text-red-400">*</span>
            </label>
            <input
              value={form.phone}
              onChange={set("phone")}
              placeholder="01XXXXXXXXX"
              className={inputCls(errors.phone)}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Email{" "}
              <span className="text-slate-300 text-[10px] font-normal">
                (optional)
              </span>
            </label>
            <input
              value={form.email}
              onChange={set("email")}
              placeholder="vendor@example.com"
              type="email"
              className={inputCls()}
            />
          </div>

          {/* Address */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Address{" "}
              <span className="text-slate-300 text-[10px] font-normal">
                (optional)
              </span>
            </label>
            <textarea
              value={form.address}
              onChange={set("address")}
              placeholder="Full address"
              rows={2}
              className={`${inputCls()} resize-none`}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-700 transition-colors"
          >
            {isEdit
              ? vendorSubmitting
                ? "Updating..."
                : "Update"
              : vendorSubmitting
                ? "Saving..."
                : "Save"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
