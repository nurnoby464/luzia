"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  ShoppingBag,
  CreditCard,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  RefreshCw,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  getAllCustomers,
  selectCustomers,
  selectCustomerLoading,
  selectCustomerPagination,
  deleteCustomer,
  updateCustomerStatus,
} from "@/lib/redux/slices/customerSlice";
import type {
  IAllCustomerQuery,
  ICustomer,
} from "@/lib/redux/types/customer.type";
import { useDebounce } from "@/lib/healper/useDebounce";

// ─── Helper Functions ─────────────────────────────────────────────────────────

const formatCurrency = (amount: number): string => {
  return `৳${amount.toLocaleString("en-BD")}`;
};

const formatDate = (dateString?: string | null): string => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getDueStatus = (
  due: number,
): { text: string; className: string; icon: React.ReactNode } => {
  if (due === 0) {
    return {
      text: "Paid",
      className: "bg-green-100 text-green-700",
      icon: <CheckCircle size={12} className="text-green-600" />,
    };
  }
  if (due < 0) {
    return {
      text: "Credit",
      className: "bg-blue-100 text-blue-700",
      icon: <CreditCard size={12} className="text-blue-600" />,
    };
  }
  return {
    text: "Due",
    className: "bg-red-100 text-red-700",
    icon: <AlertCircle size={12} className="text-red-600" />,
  };
};

// ─── Customer Management Component ────────────────────────────────────────────

export default function CustomerManagementPage() {
  const dispatch = useAppDispatch();

  // Redux state
  const customers = useAppSelector(selectCustomers);
  const loading = useAppSelector(selectCustomerLoading);
  const pagination = useAppSelector(selectCustomerPagination);

  // Local state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(
    null,
  );
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [customerToDelete, setCustomerToDelete] = useState<ICustomer | null>(
    null,
  );
  const [filterStatus, setFilterStatus] = useState<
    "all" | "due" | "paid" | "credit"
  >("all");
  const [sortBy, setSortBy] = useState<
    "name" | "totalPurchased" | "due" | "lastPurchasedAt"
  >("lastPurchasedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const pageSize = 10;
const debounceSearch = useDebounce({value:searchTerm,delay:500})
  // ── Fetch customers ─────────────────────────────────────────────────────────
  const fetchCustomers = useCallback(() => {
    const query: IAllCustomerQuery = {
      page: currentPage,
      limit: pageSize,
      sort_by: sortBy,
      sort_order: sortOrder,
    };

    if (debounceSearch) {
      query.search = debounceSearch;
    }

    if (filterStatus !== "all") {
      if (filterStatus === "due") query.due_greater_than = 0;
      if (filterStatus === "paid") query.due = 0;
      if (filterStatus === "credit") query.due_less_than = 0;
    }

    dispatch(getAllCustomers(query));
  }, [dispatch, currentPage, debounceSearch, filterStatus, sortBy, sortOrder]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage === 1) {
        fetchCustomers();
      } else {
        setCurrentPage(1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchCustomers, currentPage]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleViewDetails = (customer: ICustomer) => {
    setSelectedCustomer(customer);
    setShowDetailsModal(true);
  };

  const handleDeleteClick = (customer: ICustomer) => {
    setCustomerToDelete(customer);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (customerToDelete) {
      await dispatch(deleteCustomer(customerToDelete._id));
      setShowDeleteModal(false);
      setCustomerToDelete(null);
      fetchCustomers();
    }
  };

  const handleToggleStatus = async (customer: ICustomer) => {
    await dispatch(
      updateCustomerStatus({
        id: customer._id,
        isActive: !customer.isActive,
      }),
    );
    fetchCustomers();
  };

  // ── Filtered customers (frontend filtering for due status) ─────────────────
  const filteredCustomers = customers.filter((customer: ICustomer) => {
    if (filterStatus === "due") return customer.due > 0;
    if (filterStatus === "paid") return customer.due === 0;
    if (filterStatus === "credit") return customer.due < 0;
    return true;
  });

  // Loading skeleton
  if (loading && customers.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded-lg w-64 mb-6"></div>
            <div className="h-12 bg-gray-200 rounded-lg mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Customer Management
            </h1>
            {/* <p className="text-sm text-gray-500 mt-1">
              Manage all your customers, view purchase history, and track dues
            </p> */}
          </div>
          {/* <button className="flex items-center gap-2 px-4 py-2 bg-[#387b36] text-white rounded-lg hover:bg-[#2d5e2b] transition-colors">
            <Plus size={18} />
            Add Customer
          </button> */}
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search by name, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 text-black py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#387b36] focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === "all"
                    ? "bg-[#387b36] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus("due")}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                  filterStatus === "due"
                    ? "bg-red-500 text-white"
                    : "bg-red-50 text-red-600 hover:bg-red-100"
                }`}
              >
                <AlertCircle size={14} />
                Due
              </button>
              <button
                onClick={() => setFilterStatus("paid")}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                  filterStatus === "paid"
                    ? "bg-green-500 text-white"
                    : "bg-green-50 text-green-600 hover:bg-green-100"
                }`}
              >
                <CheckCircle size={14} />
                Paid
              </button>
              <button
                onClick={() => setFilterStatus("credit")}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                  filterStatus === "credit"
                    ? "bg-blue-500 text-white"
                    : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                }`}
              >
                <CreditCard size={14} />
                Credit
              </button>
            </div>

            {/* Sort */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "due"
                      | "name"
                      | "totalPurchased"
                      | "lastPurchasedAt",
                  )
                }
                className="px-3 py-2 border text-black border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#387b36]"
              >
                <option value="name">Name</option>
                {/* <option value="totalPurchased">Total Purchased</option>
                <option value="due">Due Amount</option> */}
                <option value="lastPurchasedAt">Last Purchase</option>
              </select>
              <button
                onClick={() =>
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                }
                className="px-3 py-2 text-black border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
              >
                {sortOrder === "asc" ? "↑" : "↓"}
              </button>
            </div>

            {/* Refresh */}
            {/* <button
              onClick={() => fetchCustomers()}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RefreshCw size={18} />
            </button> */}
          </div>
        </div>

        {/* Customer Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Contact
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Total Purchased
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Due Status
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Last Purchase
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer: ICustomer) => {
                  const dueStatus = getDueStatus(customer.due);

                  return (
                    <tr
                      key={customer._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* Customer Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                            {customer.image ? (
                              <img
                                src={customer.image}
                                alt={customer.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User size={18} className="text-gray-500" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {customer.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              ID: {customer._id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone size={12} className="text-gray-400" />
                            {customer.phone}
                          </p>
                          {customer.email && (
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Mail size={12} className="text-gray-400" />
                              {customer.email}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Total Purchased */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-gray-800">
                          {formatCurrency(customer.totalPurchased)}
                        </p>
                        <p className="text-xs text-gray-400">
                          Paid: {formatCurrency(customer.totalPaid)}
                        </p>
                      </td>

                      {/* Due Status */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium w-fit ${dueStatus.className}`}
                          >
                            {dueStatus.icon}
                            {dueStatus.text}:{" "}
                            {formatCurrency(Math.abs(customer.due))}
                          </span>
                        </div>
                      </td>

                      {/* Last Purchase */}
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-600">
                          {formatDate(customer.lastPurchasedAt)}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            customer.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {customer.isActive ? (
                            <CheckCircle size={10} />
                          ) : (
                            <XCircle size={10} />
                          )}
                          {customer.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewDetails(customer)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(customer)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(customer)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              customer.isActive
                                ? "text-gray-400 hover:bg-gray-100"
                                : "text-green-500 hover:bg-green-50"
                            }`}
                            title={
                              customer.isActive ? "Deactivate" : "Activate"
                            }
                          >
                            {customer.isActive ? (
                              <XCircle size={16} />
                            ) : (
                              <CheckCircle size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredCustomers.length === 0 && !loading && (
            <div className="text-center py-12">
              <User size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No customers found</p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="mt-2 text-sm text-[#387b36] hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-between items-center px-4 py-3 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} customers
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-600">
                  Page {currentPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(pagination.totalPages, p + 1),
                    )
                  }
                  disabled={currentPage === pagination.totalPages}
                  className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Details Modal */}
      {showDetailsModal && selectedCustomer && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) =>
            e.target === e.currentTarget && setShowDetailsModal(false)
          }
        >
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                Customer Details
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {/* Profile Section */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                  {selectedCustomer.image ? (
                    <img
                      src={selectedCustomer.image}
                      alt={selectedCustomer.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={32} className="text-gray-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    {selectedCustomer.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Customer since {formatDate(selectedCustomer.createdAt)}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs mt-2 ${
                      selectedCustomer.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {selectedCustomer.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <Phone size={18} className="text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <p className="text-sm font-medium text-gray-700">
                      {selectedCustomer.phone}
                    </p>
                  </div>
                </div>
                {selectedCustomer.email && (
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400">Email</p>
                      <p className="text-sm font-medium text-gray-700">
                        {selectedCustomer.email}
                      </p>
                    </div>
                  </div>
                )}
                {selectedCustomer.gender && (
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <User size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400">Gender</p>
                      <p className="text-sm font-medium text-gray-700 capitalize">
                        {selectedCustomer.gender}
                      </p>
                    </div>
                  </div>
                )}
                {selectedCustomer.dob && (
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Calendar size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400">Date of Birth</p>
                      <p className="text-sm font-medium text-gray-700">
                        {formatDate(selectedCustomer.dob)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Summary */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Financial Summary
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">Total Purchased</p>
                    <p className="text-lg font-bold text-gray-800">
                      {formatCurrency(selectedCustomer.totalPurchased)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">Total Paid</p>
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(selectedCustomer.totalPaid)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">Due Amount</p>
                    <p
                      className={`text-lg font-bold ${selectedCustomer.due > 0 ? "text-red-600" : "text-green-600"}`}
                    >
                      {formatCurrency(Math.abs(selectedCustomer.due))}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-xs text-gray-400">Credit</p>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(selectedCustomer.credit)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Addresses */}
              {selectedCustomer.addresses &&
                selectedCustomer.addresses.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Addresses
                    </h4>
                    <div className="space-y-2">
                      {selectedCustomer.addresses.map((address, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <MapPin size={18} className="text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700 capitalize">
                              {address.label}
                            </p>
                            <p className="text-sm text-gray-500">
                              {address.area}, {address.district}
                              {address.zip && ` - ${address.zip}`}
                            </p>
                            {address.isDefault && (
                              <span className="inline-block mt-1 text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Tags */}
              {selectedCustomer.tags && selectedCustomer.tags.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">
                    Tags
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCustomer.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-[#387b36] text-white rounded-lg hover:bg-[#2d5e2b]">
                Edit Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && customerToDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) =>
            e.target === e.currentTarget && setShowDeleteModal(false)
          }
        >
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Delete Customer
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Are you sure you want to delete{" "}
                <strong>{customerToDelete.name}</strong>? This action cannot be
                undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
