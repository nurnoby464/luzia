// app/components/AppInitializer.tsx
"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { getMyCompanyInfo, selectCompany } from "@/lib/redux/slices/authSlice";
import { useEffect } from "react";

export default function AppInitializer() {
  const dispatch = useAppDispatch();
  const company = useAppSelector(selectCompany);
//   const user = useAppSelector(selectUser);

  useEffect(() => {
    if (!company) dispatch(getMyCompanyInfo());
    // if (!user)    dispatch(getMe());           // auth user
    // dispatch(getSettings()); etc.
  }, []);

  return null;
}