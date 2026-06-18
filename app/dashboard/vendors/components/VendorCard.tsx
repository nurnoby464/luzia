"use client"

import { Building2, Mail, MapPin, Phone } from "lucide-react";
import VendorMenu from "./VendorMenu";
import { fmt, } from "../page";
import { Vendor } from "@/lib/redux/types/vendor.types";

export default function VendorCard({
  vendor,
  onEdit,
  onDelete,
}: {
  vendor: Vendor;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group rounded-xl border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Building2 size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">
              {vendor.name}
            </p>
            <span className="text-[10px] font-medium text-slate-400 tracking-wide uppercase">
              {vendor.vendor_code}
            </span>
          </div>
        </div>
        <VendorMenu onEdit={onEdit} onDelete={onDelete} />
      </div>

      {/* Contact Info */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Phone size={11} className="shrink-0 text-slate-400" />
          <span>{vendor.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Mail size={11} className="shrink-0 text-slate-400" />
          <span className="truncate">{vendor.email}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MapPin size={11} className="shrink-0 text-slate-400" />
          <span className="truncate">{vendor.address}</span>
        </div>
      </div>

      {/* Financials */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-50">
        <div className="text-center">
          <p className="text-[10px] text-slate-400 mb-0.5">Payable</p>
          <p className="text-xs font-semibold text-slate-700">
            ৳{fmt(vendor.total_payable)}
          </p>
        </div>
        <div className="text-center border-x border-slate-50">
          <p className="text-[10px] text-slate-400 mb-0.5">Paid</p>
          <p className="text-xs font-semibold text-emerald-600">
            ৳{fmt(vendor.total_paid)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-400 mb-0.5">Due</p>
          <p
            className={`text-xs font-semibold ${vendor.due > 0 ? "text-red-500" : "text-slate-500"}`}
          >
            ৳{fmt(vendor.due)}
          </p>
        </div>
      </div>
    </div>
  );
}