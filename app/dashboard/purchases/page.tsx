"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { getAllVendor } from "@/lib/redux/slices/vendorSlice";
import {
  clearPurchaseError,
  getAllPurchases,
  getPurchaseById,
  selectPurchaseError,
  selectPurchaseLoading,
  selectPurchasePagination,
  selectPurchases,
  selectSelectedPurchase,
  updatePurchasePayment,
} from "@/lib/redux/slices/purchaseSlice";
import { getCategoryTree } from "@/lib/redux/slices/categorySlice";
import { getAllProduct } from "@/lib/redux/slices/productsSlice";
import { toast } from "@/lib/healper/toast";

import PurchaseTable from "./components/PurchaseTable";
import PurchaseDetailsModal from "./components/PurchaseDetailsModal";
import PurchaseFormModal from "./components/PurchaseFormModal";
import { Purchase } from "@/lib/redux/types/purchase.type";
import AddPaymentModal from "./components/AddPaymentModal";
import Pagination from "@/lib/shared/Pagination";
import PurchaseInvoiceModal from "./components/PurchaseInvoiceModal";

export default function ProductPurchasePage() {
  const dispatch = useAppDispatch();
  const purchases = useAppSelector(selectPurchases);
  const loading = useAppSelector(selectPurchaseLoading);
  const error = useAppSelector(selectPurchaseError);
  const selectedPurchase = useAppSelector(selectSelectedPurchase);
  const purchasePagination = useAppSelector(selectPurchasePagination);

  const [page, setPage] = useState(1);

  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentPurchase, setPaymentPurchase] = useState<Purchase | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoicePurchase, setInvoicePurchase] = useState<Purchase | null>(null);

  const handleInvoice = (purchase: Purchase) => {
    setInvoicePurchase(purchase);
    setShowInvoice(true);
  };
  const handleAddPayment = (purchase: Purchase) => {
    setPaymentPurchase(purchase);
    setShowAddPayment(true);
  };

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const loadAllPurchase = useCallback(async () => {
    await dispatch(getAllPurchases({ page, limit: 10 }));
  }, [dispatch, page]);

  useEffect(() => {
    dispatch(getAllVendor());
    loadAllPurchase();
    dispatch(getCategoryTree());
    dispatch(getAllProduct({ search: "" }));
  }, [dispatch, loadAllPurchase]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearPurchaseError());
    }
  }, [error, dispatch]);

  const handleRowClick = async (id: string) => {
    await dispatch(getPurchaseById(id));
    setShowDetails(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Product Purchase
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {purchases.length} purchase{purchases.length !== 1 ? "s" : ""}{" "}
              recorded
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center cursor-pointer gap-2 bg-[#317c69] hover:bg-[#275348] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Purchase
          </button>
        </div>

        {/* Table */}
        <PurchaseTable
          purchases={purchases}
          loading={loading}
          onRowClick={handleRowClick}
          onAddPayment={(purchase) => {
            setPaymentPurchase(purchase);
            setShowAddPayment(true);
          }}
          onInvoice={(invoice) => {
            handleInvoice(invoice);
          }}
        />
      </div>

      {/* Modals */}
      {showDetails && selectedPurchase && (
        <PurchaseDetailsModal
          purchase={selectedPurchase}
          onClose={() => setShowDetails(false)}
        />
      )}

      {showAddPayment && paymentPurchase && (
        <AddPaymentModal
          purchase={paymentPurchase}
          onClose={() => {
            setShowAddPayment(false);
            setPaymentPurchase(null);
          }}
          onSave={async (data) => {
            // dispatch your payment thunk here
            const res = await dispatch(updatePurchasePayment(data));
            if (updatePurchasePayment.fulfilled.match(res)) {
              toast.success("Payment updated successfully");
              setShowAddPayment(false);
            }
          }}
        />
      )}
      {showInvoice && invoicePurchase && (
        <PurchaseInvoiceModal
          purchase={invoicePurchase}
          onClose={() => {
            setShowInvoice(false);
            setInvoicePurchase(null);
          }}
        />
      )}
      {purchasePagination && purchasePagination.totalPages > 1 && (
        <div className="mt-3">
          <Pagination
            totalPages={purchasePagination.totalPages}
            setPage={setPage}
            page={page}
          ></Pagination>
        </div>
      )}
      {showForm && <PurchaseFormModal onClose={() => setShowForm(false)} />}
    </div>
  );
}
