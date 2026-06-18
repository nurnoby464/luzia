"use client";

import { useState, useRef } from "react";
import CompanyAvatar from "./CompanyAvatar";
import { CompanyInfo } from "@/lib/redux/types/auth.types";
import { uploadImageToCloudinary } from "@/lib/healper/cloudinary";

interface Props {
  company: CompanyInfo;
  saving: boolean;
  onSave: (data: {
    company_name: string;
    phone: string;
    logo: string;
    address: string;
  }) => void;
  onCancel: () => void;
}

export default function CompanyEditForm({
  company,
  saving,
  onSave,
  onCancel,
}: Props) {
  const [name, setName]       = useState(company.company_name);
  const [phone, setPhone]     = useState(company.phone);
  const [logo, setLogo]       = useState(company.logo ?? "");
  const [address, setAddress] = useState(company.address);

  // logo upload state
  const [uploading, setUploading]   = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [preview, setPreview]       = useState<string | null>(company.logo ?? null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File picked → show local preview + upload to Cloudinary ──────────────
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // instant local preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setUploadError(null);
    setUploading(true);

    try {
      const res = await uploadImageToCloudinary(file, {
        // folder: "<company_name>/logo"  e.g. "rupbaan_fashion/logo"
        folder: `${name.trim().toLowerCase().replace(/\s+/g, "_")}/logo`,
      });
      setLogo(res.secure_url);   // store Cloudinary URL → will be sent to backend
    } catch {
      setUploadError("Upload failed. Please try again.");
      setPreview(company.logo ?? null); // revert preview
      setLogo(company.logo ?? "");
    } finally {
      setUploading(false);
      // reset file input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = () => {
    if (!name.trim() || !phone.trim() || uploading) return;
    onSave({ company_name: name, phone, logo, address });
  };

  const isBusy = saving || uploading;

  return (
    <div className="space-y-5 py-2">

      {/* ── Logo upload ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">

        {/* Avatar / preview */}
        <div className="relative flex-shrink-0">
          <CompanyAvatar logo={preview ?? undefined} name={name} size="lg" />
          {uploading && (
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
              <Spinner />
            </div>
          )}
        </div>

        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-2">Company logo</p>

          {/* hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 text-sm border border-dashed border-gray-300 hover:border-gray-400 text-gray-500 hover:text-gray-700 rounded-lg px-4 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UploadIcon />
            {uploading ? "Uploading..." : "Upload image"}
          </button>

          {uploadError && (
            <p className="text-xs text-red-500 mt-1.5">{uploadError}</p>
          )}

          {logo && !uploading && (
            <p className="text-[11px] text-green-600 mt-1.5 flex items-center gap-1">
              <CheckIcon />
              Uploaded successfully
            </p>
          )}
        </div>
      </div>

      {/* ── Editable text fields ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Company name"
          required
          value={name}
          onChange={setName}
          placeholder="Rupbaan Fashion"
        />
        <Field
          label="Phone"
          required
          value={phone}
          onChange={setPhone}
          placeholder="+880 1700 000000"
        />
        <div className="sm:col-span-2">
          <Field
            label="Address"
            value={address}
            onChange={setAddress}
            placeholder="Dhaka, Bangladesh"
          />
        </div>
      </div>

      {/* ── Read-only section ─────────────────────────────────────────── */}
      <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-2">
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2">
          Managed by super admin
        </p>
        <ReadOnlyRow label="Email" value={company.company_email} />
        {company.domain    && <ReadOnlyRow label="Domain"    value={company.domain}    mono />}
        {company.subdomain && <ReadOnlyRow label="Subdomain" value={company.subdomain} mono />}
      </div>

      {/* ── Actions ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          onClick={onCancel}
          disabled={isBusy}
          className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg transition-colors disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={isBusy || !name.trim() || !phone.trim()}
          className="text-sm bg-gray-900 text-white px-5 py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving && <Spinner />}
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

// ── Small sub-components ───────────────────────────────────────────────────

function Field({
  label, value, onChange, placeholder, required,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-300 text-gray-800 placeholder:text-gray-300"
      />
    </div>
  );
}

function ReadOnlyRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-400 text-xs">{label}</span>
      <span className={`text-gray-600 text-xs ${mono ? "font-mono bg-gray-100 px-2 py-0.5 rounded" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}