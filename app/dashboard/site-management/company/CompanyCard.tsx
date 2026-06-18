"use client";

import { useAppDispatch } from "@/lib/redux/hook";
import { CompanyInfo } from "@/lib/redux/types/auth.types";
import { useState } from "react";
import CompanyAvatar from "./CompanyAvatar";
import CompanyEditForm from "./CompanyEditForm";
import CompanyViewRow from "./CompanyViewRow";
import StatusBadge from "./StatusBadge";
import { getMyCompanyInfo, updateMyCompany } from "@/lib/redux/slices/authSlice";


interface Props {
  company: CompanyInfo;
}

export default function CompanyCard({ company }: Props) {
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (data: {
    company_name: string;
    phone: string;
    logo: string;
    address: string;
  }) => {
    setSaving(true);
    try {
    const res =  await dispatch(updateMyCompany(data)).unwrap();
    if(res.success){
        await dispatch(getMyCompanyInfo())
    }
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100">
        <CompanyAvatar logo={company.logo} name={company.company_name} />

        <div className="flex-1 min-w-0">
          <p className="text-lg font-medium text-gray-900 truncate">
            {company.company_name}
          </p>
          <p className="text-sm text-gray-400 truncate mt-0.5">
            {company.company_email}
          </p>
          <div className="mt-2">
            <StatusBadge status={company.status} />
          </div>
        </div>

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 hover:border-gray-300 rounded-lg px-3 py-1.5 transition-colors"
          >
            <EditIcon />
            Edit
          </button>
        )}
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div className="px-6 py-4">
        {editing ? (
          <CompanyEditForm
            company={company}
            saving={saving}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <div className="divide-y divide-gray-100">
            <CompanyViewRow
              icon={<PhoneIcon />}
              label="Phone"
              value={company.phone}
            />
            <CompanyViewRow
              icon={<MapIcon />}
              label="Address"
              value={company.address}
            />
            <CompanyViewRow
              icon={<GlobeIcon />}
              label="Domain"
              value={company.domain}
              mono
            />
            <CompanyViewRow
              icon={<AtIcon />}
              label="Subdomain"
              value={company.subdomain}
              mono
            />
            <CompanyViewRow
              icon={<CalendarIcon />}
              label="Member since"
              value={new Date(company.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function EditIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 012.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
    </svg>
  );
}
function PhoneIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;
}
function MapIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
}
function GlobeIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" /></svg>;
}
function AtIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>;
}
function CalendarIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
}