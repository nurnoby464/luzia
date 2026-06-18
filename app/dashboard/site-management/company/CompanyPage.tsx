"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { getMyCompanyInfo, selectCompany, selectCompanyLoading } from "@/lib/redux/slices/authSlice";
import { useEffect } from "react";
import CompanyCardSkeleton from "./CompanyCardSkeleton";
import CompanyCard from "./CompanyCard";
export default function CompanyPage() {
  const dispatch = useAppDispatch();
  const company = useAppSelector(selectCompany);
  const loading = useAppSelector(selectCompanyLoading);

  useEffect(() => {
    if (!company) {
      dispatch(getMyCompanyInfo());
    }
  }, []);

  if (loading) return <CompanyCardSkeleton />;

  if (!company) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-gray-400">No company data found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-xl font-medium text-gray-800 mb-6">
          Company Information
        </h1>
        <CompanyCard company={company} />
      </div>
    </div>
  );
}