"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Building2 } from "lucide-react";
import Pagination from "@/lib/shared/Pagination";
import VendorFormModal from "./components/VendorFormModal";
import VendorCard from "./components/VendorCard";
import DeleteModal from "./components/DeleteModal";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  createVendor,
  deleteVendor,
  getAllVendor,
  selectVendor,
  selectVendorLoading,
  selectVendorPagination,
  updateVendor,
} from "@/lib/redux/slices/vendorSlice";
import {
  Vendor,
  VendorFormData,
  VendorUpdatePayload,
} from "@/lib/redux/types/vendor.types";
import { toast } from "@/lib/healper/toast";

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function fmt(n: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "decimal",
    minimumFractionDigits: 0,
  }).format(n);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function VendorPage() {
  // const [vendors, setVendors] = useState<Vendor[]>(DUMMY_VENDORS);
  const dispatch = useAppDispatch();
  const vendors = useAppSelector(selectVendor);
  const vendorPagination = useAppSelector(selectVendorPagination);
  const vendorLoading = useAppSelector(selectVendorLoading);
  const [page, setPage] = useState(1);
  const limit = 10;

  const [formModal, setFormModal] = useState<{
    open: boolean;
    vendor?: Vendor | null;
  }>({ open: false });
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    vendor?: Vendor | null;
  }>({ open: false });

  const loadVendors = useCallback(async () => {
    await dispatch(getAllVendor({ page, limit }));
  }, [page, dispatch]);

  const handleSave = useCallback(
    async (data: VendorFormData) => {
      if (formModal.vendor) {
        // Edit
        const payload: VendorUpdatePayload = {
          _id: formModal.vendor._id,
          ...data,
        };
        const result = await dispatch(updateVendor(payload));
        if (updateVendor.fulfilled.match(result)) {
          toast.success("Vendor updated successfully");
          await loadVendors();
        }
      } else {
        // Create
        const result = await dispatch(createVendor(data));
        if (createVendor.fulfilled.match(result)) {
          // toast.promise("Vendor created successfully");
          toast.success("Vendor created successfully");
          setFormModal({ open: false, vendor: null });
          await loadVendors();
        }
      }
      setFormModal({ open: false });
    },
    [formModal.vendor, dispatch, loadVendors],
  );

  const handleDelete = useCallback(async () => {
    if (!deleteModal.vendor) return;
    console.log(deleteModal.vendor._id);
    const result = await dispatch(deleteVendor(deleteModal.vendor._id));
    if (deleteVendor.fulfilled.match(result)) {
      toast.success("Vendor deleted successfully");
      await loadVendors();
      setDeleteModal({ open: false });
    }
  }, [dispatch, deleteModal, loadVendors]);
  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">
              Vendor Management
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {vendors && vendors?.length} vendors total
            </p>
          </div>
          <button
            onClick={() => setFormModal({ open: true, vendor: null })}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-700 transition-colors"
          >
            <Plus size={14} strokeWidth={2.5} /> Add Vendor
          </button>
        </div>

        {/* Summary Cards */}
        {/* <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            {
              label: "Total Payable",
              value: totalPayable,
              icon: Wallet,
              color: "text-slate-600",
              bg: "bg-slate-100",
            },
            {
              label: "Total Paid",
              value: totalPaid,
              icon: TrendingUp,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
            {
              label: "Total Due",
              value: totalDue,
              icon: TrendingDown,
              color: "text-red-500",
              bg: "bg-red-50",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-100 bg-white px-4 py-3 flex items-center gap-3 shadow-sm"
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}
              >
                <Icon size={15} className={color} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400">{label}</p>
                <p className={`text-sm font-semibold ${color}`}>
                  ৳{fmt(value)}
                </p>
              </div>
            </div>
          ))}
        </div> */}

        {/* Vendor Grid */}
        {vendors && vendors?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Building2
              size={32}
              strokeWidth={1.2}
              className="mb-3 opacity-40"
            />
            <p className="text-sm font-medium">No vendors yet</p>
            <p className="text-xs mt-1">
              {`Click "Add Vendor" to get started`}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-5">
              {vendors &&
                vendors.length > 0 &&
                vendors?.map((vendor) => (
                  <VendorCard
                    key={vendor._id}
                    vendor={vendor}
                    onEdit={() => setFormModal({ open: true, vendor })}
                    onDelete={() => setDeleteModal({ open: true, vendor })}
                  />
                ))}
            </div>

            {vendorPagination && vendorPagination.totalPages > 1 && (
              <Pagination
                totalPages={vendorPagination?.totalPages}
                page={page}
                setPage={setPage}
              ></Pagination>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {formModal.open && (
        <VendorFormModal
          initial={formModal.vendor}
          onClose={() => setFormModal({ open: false })}
          onSave={handleSave}
        />
      )}
      {deleteModal.open && deleteModal.vendor && (
        <DeleteModal
          vendor={deleteModal.vendor}
          onClose={() => setDeleteModal({ open: false })}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
