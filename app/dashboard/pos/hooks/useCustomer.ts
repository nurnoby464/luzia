"use client";

import { useCallback, useEffect, useState } from "react";
import type { ICustomerResult } from "../types/pos.types";
import { DUMMY_CUSTOMERS } from "../data/pos.data";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  getAllCustomers,
  selectCustomers,
} from "@/lib/redux/slices/customerSlice";
import { useDebounce } from "@/lib/healper/useDebounce";

// ─── useCustomer ──────────────────────────────────────────────────────────────

export function useCustomer() {
  const dispatch = useAppDispatch();
  const customers = useAppSelector(selectCustomers);
  const [customerQuery, setCustomerQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<ICustomerResult | null>(null);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  const debounceSearch = useDebounce({ value: customerQuery, delay: 400 });

  const loadCustomers = useCallback(async () => {
    await dispatch(
      getAllCustomers({ search: debounceSearch ? debounceSearch : undefined }),
    );
  }, [dispatch, debounceSearch]);

  useEffect(() => {
    if (debounceSearch.length < 1) return;
    dispatch(getAllCustomers({ search: debounceSearch }));
  }, [dispatch, debounceSearch]);

  const handleCustomerSearch = async (q: string) => {
    setCustomerQuery(q);
    setSelectedCustomer(null);
    if (q.length < 2) {
      setShowCustomerDropdown(false);
      return;
    }
    console.log(q);
    await loadCustomers();

    setShowCustomerDropdown(true);
  };

  const selectCustomer = (customer: ICustomerResult) => {
    setSelectedCustomer(customer);
    setCustomerQuery("");
    setShowCustomerDropdown(false);
  };

  const clearCustomer = () => {
    setSelectedCustomer(null);
    setCustomerQuery("");
    setShowCustomerDropdown(false);
  };

  const handleCustomerCreated = (newCustomer: ICustomerResult) => {
    DUMMY_CUSTOMERS.push(newCustomer);
    selectCustomer(newCustomer);
  };

  return {
    customerQuery,
    customerResults: customers,
    selectedCustomer,
    showCustomerDropdown,
    setShowCustomerDropdown,
    handleCustomerSearch,
    selectCustomer,
    clearCustomer,
    handleCustomerCreated,
  };
}
