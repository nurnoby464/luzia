"use client";

import { useState } from "react";

// ── Hooks ──────────────────────────────────────────────────────────────────────
import { useCart } from "../pos/hooks/useCart";
import { useCustomer } from "../pos//hooks/useCustomer";

// ── Components ─────────────────────────────────────────────────────────────────
import ProductGrid from "../pos/components/ProductGrid";
import CustomerSearch from "../pos/components/CustomerSearch";
import CartPanel from "../pos/components/CartPanel";
import PaymentPanel from "../pos/components/PaymentPanel";
import VariantPicker from "../pos/components/VariantPicker";
import ReceiptModal from "../pos/components/ReceiptModal";
import CreateCustomerModal from "../pos/components/CreateCustomerModal";

// ── Types ──────────────────────────────────────────────────────────────────────
import type {
  IProduct,
  IVariant,
  PaymentMethod,
  ISaleReceipt,
} from "../pos/types/pos.types";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { createSale, selectSubmitting } from "@/lib/redux/slices/saleServices";

// ─── Component ────────────────────────────────────────────────────────────────

export default function POSPage() {
  // ── Cart ────────────────────────────────────────────────────────────────────
  const {
    cart,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    grossAmount,
    itemDiscountTotal,
  } = useCart();

  // ── Customer ────────────────────────────────────────────────────────────────
  const {
    customerQuery,
    customerResults,
    selectedCustomer,
    showCustomerDropdown,
    setShowCustomerDropdown,
    handleCustomerSearch,
    selectCustomer,
    clearCustomer,
    handleCustomerCreated,
  } = useCustomer();

  // ── Payment state ───────────────────────────────────────────────────────────
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paidInput, setPaidInput] = useState("");
  const [note, setNote] = useState("");
  const [discount, setDiscount] = useState("");

  // ── UI state ────────────────────────────────────────────────────────────────
  const [variantPickerProduct, setVariantPickerProduct] =
    useState<IProduct | null>(null);
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
  const [receipt, setReceipt] = useState<ISaleReceipt | null>(null);
  const [loading, setLoading] = useState(false);

  // ── refreshKey: increment to trigger ProductGrid reload ─────────────────────
  const [refreshKey, setRefreshKey] = useState(0);

  // ── Derived totals ───────────────────────────────────────────────────────────
  const extraDiscount = Number(discount) || 0;
  const discountTotal = itemDiscountTotal + extraDiscount;
  const netAmount = Math.max(0, grossAmount - discountTotal);
  const paidAmount =
    paymentMethod === "cash" ? Number(paidInput) || 0 : netAmount;
  const changeAmount =
    paymentMethod === "cash" ? Math.max(0, paidAmount - netAmount) : 0;
  const dueAmount = Math.max(0, netAmount - paidAmount);

  // ── Redux ───────────────────────────────────────────────────────────────────
  const dispatch = useAppDispatch();
  const saleSubmitting = useAppSelector(selectSubmitting);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleProductClick = (product: IProduct) => {
    if (product.variants.length === 1) {
      addToCart(product, product.variants[0]);
    } else {
      setVariantPickerProduct(product);
    }
  };

  const handleVariantSelect = (variant: IVariant) => {
    if (variantPickerProduct) {
      addToCart(variantPickerProduct, variant);
      setVariantPickerProduct(null);
    }
  };

  const handleCharge = async () => {
    if (cart.length === 0) return;
    setLoading(true);

    const data = {
      customerPhone: selectedCustomer?.phone,
      customerName: selectedCustomer?.name,
      customerId: selectedCustomer?._id,
      items: cart,
      paymentMethod,
      paidAmount,
      discount,
      note,
      changeAmount,
    };

    const res = await dispatch(createSale(data));
    if (createSale.fulfilled.match(res)) {
      setRefreshKey((k) => k + 1); // ← triggers ProductGrid to reload
      await new Promise((r) => setTimeout(r, 800));
      const saleCode = "SALE-" + Date.now().toString().slice(-8);
      setReceipt({
        saleCode,
        items: cart,
        grossAmount,
        discountTotal,
        netAmount,
        paidAmount,
        changeAmount,
        dueAmount,
        paymentMethod,
        note,
        saleDate: new Date(),
      });
    }
    setLoading(false);
  };

  const handleNewSale = () => {
    setReceipt(null);
    clearCart();
    clearCustomer();
    setPaidInput("");
    setNote("");
    setDiscount("");
    setPaymentMethod("cash");
  };

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      {/* ── Left: Product Grid ── */}
      <ProductGrid
        refreshKey={refreshKey}
        onProductClick={handleProductClick}
      />

      {/* ── Right: Cart & Payment panel ── */}
      <div className="w-80 xl:w-96 flex flex-col bg-white border-l border-stone-200 shrink-0">
        {/* Customer search */}
        <CustomerSearch
          customerQuery={customerQuery}
          customerResults={customerResults}
          selectedCustomer={selectedCustomer}
          showCustomerDropdown={showCustomerDropdown}
          onSearch={handleCustomerSearch}
          onSelect={selectCustomer}
          onClear={clearCustomer}
          onWalkIn={() =>
            selectCustomer({ _id: "", name: customerQuery, phone: "" })
          }
          onCreateNew={() => setShowCreateCustomerModal(true)}
          onCloseDropdown={() => setShowCustomerDropdown(false)}
        />

        {/* Cart items */}
        <CartPanel
          cart={cart}
          onUpdateQty={updateQty}
          onRemoveItem={removeItem}
          onClearCart={clearCart}
        />

        {/* Totals, payment, charge */}
        <PaymentPanel
          hasItems={cart.length > 0}
          grossAmount={grossAmount}
          discountTotal={discountTotal}
          netAmount={netAmount}
          paidAmount={paidAmount}
          changeAmount={changeAmount}
          dueAmount={dueAmount}
          paymentMethod={paymentMethod}
          paidInput={paidInput}
          note={note}
          discount={discount}
          loading={loading}
          onPaymentMethodChange={setPaymentMethod}
          onPaidInputChange={setPaidInput}
          onNoteChange={setNote}
          onDiscountChange={setDiscount}
          onCharge={handleCharge}
        />
      </div>

      {/* ── Modals ── */}

      {variantPickerProduct && (
        <VariantPicker
          product={variantPickerProduct}
          onSelect={handleVariantSelect}
          onClose={() => setVariantPickerProduct(null)}
        />
      )}

      {showCreateCustomerModal && (
        <CreateCustomerModal
          onClose={() => setShowCreateCustomerModal(false)}
          onCustomerCreated={handleCustomerCreated}
        />
      )}

      {receipt && (
        <ReceiptModal
          sale={receipt}
          customer={selectedCustomer}
          onClose={() => setReceipt(null)}
          onNewSale={handleNewSale}
        />
      )}
    </div>
  );
}