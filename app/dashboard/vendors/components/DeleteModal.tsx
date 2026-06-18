import { Vendor } from "@/lib/redux/types/vendor.types";
import Modal from "./Modal";
import { AlertTriangle } from "lucide-react";
import { useAppSelector } from "@/lib/redux/hook";
import { selectVendorSubmitting } from "@/lib/redux/slices/vendorSlice";

export default function DeleteModal({
  vendor,
  onClose,
  onConfirm,
}: {
  vendor: Vendor;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const vendorSubmitting = useAppSelector(selectVendorSubmitting);
  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl">
        <div className="p-5 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800 mb-1">
            Delete Vendor
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="font-medium text-slate-700">{vendor.name}</span>?
            This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-2 border-t border-slate-100 px-5 py-4">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-lg bg-red-500 py-2 text-xs font-medium text-white hover:bg-red-600 transition-colors"
          >
            {vendorSubmitting ? "Deleting.." : "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
