import { formatBDPrice } from "@/lib/healper/formatPrice";
import { IProductVariantData } from "@/lib/redux/types/product.type";
import { UpdateStockPayload } from "@/lib/redux/types/purchase.type";
import { useState } from "react";

type Props = {
  product: IProductVariantData;
  onClose: () => void;
  onConfirm: (purchaseData: UpdateStockPayload) => void;
  isSubmitting?: boolean; // true while updateStock thunk is pending
};

export const BuyItemModal = ({
  product,
  onClose,
  onConfirm,
  isSubmitting = false,
}: Props) => {
  const [quantity, setQuantity] = useState(1);
  const [paidAmount, setPaidAmount] = useState("");
  const [customBuyingPrice, setCustomBuyingPrice] = useState<string>("");
  const [customSellingPrice, setCustomSellingPrice] = useState<string>("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [note, setNote] = useState("");

  const effectiveBuyingPrice = customBuyingPrice
    ? parseFloat(customBuyingPrice.replace(/\D/g, "")) ||
      product?.buying_price ||
      0
    : product?.buying_price || 0;

  const effectiveSellingPrice = customSellingPrice
    ? parseFloat(customSellingPrice.replace(/\D/g, "")) ||
      product?.selling_price ||
      0
    : product?.selling_price || 0;

  const totalPrice = effectiveBuyingPrice * quantity;
  const paid = parseFloat(paidAmount.replace(/\D/g, "")) || 0;
  const change = paid - totalPrice;

  const increaseQuantity = () => setQuantity((prev) => prev + 1);
  const decreaseQuantity = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const handlePaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaidAmount(e.target.value.replace(/\D/g, ""));
  };

  const handleBuyingPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomBuyingPrice(e.target.value.replace(/\D/g, ""));
  };

  const handleSellingPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomSellingPrice(e.target.value.replace(/\D/g, ""));
  };

  const handleConfirm = () => {
    if (isSubmitting) return;
    onConfirm({
      variantId: product?._id,
      productName: product?.productName,
      quantity,
      sellingPrice: effectiveSellingPrice,
      buyingPrice: effectiveBuyingPrice,
      totalPrice,
      paidAmount: paid,
      change,
      purchaseDate: purchaseDate
        ? new Date(purchaseDate).toISOString()
        : undefined,
      note: note.trim() || undefined,
    });
  };

  const isConfirmDisabled =
    isSubmitting || quantity === 0 || (paid > 0 && paid < totalPrice);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md overflow-hidden border border-neutral-200">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-9 h-1 rounded-full bg-neutral-200" />
        </div>

        {/* Header */}
        <div className="px-5 py-3 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-[15px] font-medium text-neutral-900">
              Buy {product?.productName}
            </p>
            <p className="text-xs text-neutral-500">Complete your purchase</p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors cursor-pointer border border-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Product info grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                label: "Color",
                value: (
                  <div className="flex items-center gap-2 mt-0.5">
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: product?.color || "#CCCCCC" }}
                    />
                    <span className="text-[13px] font-medium text-neutral-800 truncate">
                      {product?.color}
                    </span>
                  </div>
                ),
              },
              {
                label: "Stock",
                value: (
                  <p className="text-[13px] font-medium text-neutral-800 mt-0.5">
                    {product?.stock} units
                  </p>
                ),
              },
              {
                label: "Selling price",
                value: (
                  <p className="text-[13px] font-medium text-neutral-800 mt-0.5 truncate">
                    {formatBDPrice(product?.selling_price)}
                  </p>
                ),
              },
              {
                label: "SKU",
                value: (
                  <p className="text-[13px] font-medium text-neutral-800 mt-0.5 truncate">
                    {product?.sku}
                  </p>
                ),
              },
            ].map(({ label, value }) => (
              <div key={label} className="bg-neutral-50 rounded-xl px-3 py-2.5">
                <p className="text-[11px] text-neutral-500">{label}</p>
                {value}
              </div>
            ))}
          </div>

          {/* Buying price — grouped box */}
          <div>
            <label className="block text-xs font-medium text-neutral-800 mb-2">
              Buying price
            </label>
            <div className="rounded-xl border border-neutral-200 overflow-hidden">
              <div className="px-4 py-2.5 flex justify-between items-center bg-white">
                <span className="text-[13px] text-neutral-500">Default</span>
                <span className="text-[13px] font-medium text-neutral-800">
                  {formatBDPrice(product?.buying_price)}
                </span>
              </div>
              <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 flex justify-between items-center gap-3">
                <span className="text-[13px] text-neutral-500 shrink-0">
                  Custom
                </span>
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-neutral-400">
                    ৳
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      customBuyingPrice
                        ? parseInt(customBuyingPrice).toLocaleString()
                        : ""
                    }
                    onChange={handleBuyingPriceChange}
                    disabled={isSubmitting}
                    placeholder={`${product?.buying_price}`}
                    className="w-full pl-7 pr-3 py-1.5 text-[13px] font-medium text-neutral-800 bg-white border border-neutral-200 rounded-lg focus:border-[#4318FF] focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
            {customBuyingPrice &&
              effectiveBuyingPrice !== (product?.buying_price || 0) && (
                <p className="text-xs text-amber-600 mt-1.5">
                  ⚠ Using custom price — differs from default
                </p>
              )}
          </div>

          {/* Selling price — grouped box */}
          <div>
            <label className="block text-xs font-medium text-neutral-800 mb-2">
              Selling price
            </label>
            <div className="rounded-xl border border-neutral-200 overflow-hidden">
              <div className="px-4 py-2.5 flex justify-between items-center bg-white">
                <span className="text-[13px] text-neutral-500">Default</span>
                <span className="text-[13px] font-medium text-neutral-800">
                  {formatBDPrice(product?.selling_price)}
                </span>
              </div>
              <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 flex justify-between items-center gap-3">
                <span className="text-[13px] text-neutral-500 shrink-0">
                  Custom
                </span>
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-neutral-400">
                    ৳
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      customSellingPrice
                        ? parseInt(customSellingPrice).toLocaleString()
                        : ""
                    }
                    onChange={handleSellingPriceChange}
                    disabled={isSubmitting}
                    placeholder={`${product?.selling_price}`}
                    className="w-full pl-7 pr-3 py-1.5 text-[13px] font-medium text-neutral-800 bg-white border border-neutral-200 rounded-lg focus:border-[#4318FF] focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
            {customSellingPrice &&
              effectiveSellingPrice !== (product?.selling_price || 0) && (
                <p className="text-xs text-amber-600 mt-1.5">
                  ⚠ Using custom price — differs from default
                </p>
              )}
          </div>

          {/* Purchase Date */}
          <div>
            <label className="block text-xs font-medium text-neutral-800 mb-2">
              Purchase date{" "}
              <span className="text-neutral-400 font-normal">(optional)</span>
            </label>
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white focus:border-[#4318FF] focus:outline-none text-[13px] font-medium text-neutral-800 transition-colors disabled:opacity-50"
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium text-neutral-800 mb-2">
              Note{" "}
              <span className="text-neutral-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isSubmitting}
              placeholder="Add a note..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-white focus:border-[#4318FF] focus:outline-none text-[13px] text-neutral-800 transition-colors resize-none disabled:opacity-50"
            />
          </div>

          {/* Quantity */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-neutral-800">
                Quantity <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-neutral-400">
                {product?.stock} available
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1 || isSubmitting}
                className="w-9 h-9 rounded-xl border border-neutral-200 flex items-center justify-center text-neutral-800 text-lg font-medium hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                −
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={quantity}
                disabled={isSubmitting}
                onChange={(e) => {
                  const val = parseInt(e.target.value.replace(/\D/g, "")) || 1;
                  setQuantity(val < 1 ? 1 : val);
                }}
                onBlur={(e) => {
                  if (!e.target.value || parseInt(e.target.value) < 1) {
                    setQuantity(1);
                  }
                }}
                className="flex-1 text-center text-[22px] font-medium text-neutral-900 border border-neutral-200 rounded-xl py-1 focus:border-[#4318FF] focus:outline-none transition-colors bg-white disabled:opacity-50"
              />
              <button
                onClick={increaseQuantity}
                disabled={isSubmitting}
                className="w-9 h-9 rounded-xl border border-neutral-200 flex items-center justify-center text-neutral-800 text-lg font-medium hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Total */}
          <div className="bg-neutral-50 rounded-xl px-4 py-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[12px] text-neutral-500">
                {quantity} × {formatBDPrice(effectiveBuyingPrice)}
              </span>
              <span className="text-[13px] text-neutral-500">
                {formatBDPrice(totalPrice)}
              </span>
            </div>
            <div className="border-t border-neutral-200 pt-2 flex justify-between items-baseline">
              <span className="text-[13px] font-medium text-neutral-800">
                Total
              </span>
              <span className="text-[20px] font-medium text-neutral-900">
                {formatBDPrice(totalPrice)}
              </span>
            </div>
          </div>

          {/* Paid */}
          <div>
            <label className="block text-xs font-medium text-neutral-800 mb-2">
              Paid amount <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-neutral-400">
                ৳
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={paidAmount ? parseInt(paidAmount).toLocaleString() : ""}
                onChange={handlePaidChange}
                disabled={isSubmitting}
                placeholder="0"
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-white focus:border-[#4318FF] focus:outline-none text-[13px] font-medium text-neutral-800 transition-colors disabled:opacity-50"
              />
            </div>
            {paid > 0 && paid < totalPrice && (
              <p className="text-xs text-red-500 mt-1.5">
                Need {formatBDPrice(totalPrice - paid)} more
              </p>
            )}
          </div>

          {/* Change */}
          {paid >= totalPrice && paid > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 flex justify-between items-center">
              <span className="text-[13px] font-medium text-green-700">
                Change
              </span>
              <span className="text-[18px] font-medium text-green-700">
                {formatBDPrice(change)}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-neutral-100 bg-neutral-50 flex gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-2.5 rounded-xl border border-neutral-200 text-neutral-500 text-[13px] font-medium hover:text-neutral-800 hover:border-neutral-400 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className="flex-1 py-2.5 rounded-xl bg-[#4318FF] text-white text-[13px] font-medium hover:bg-[#3612d0] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Confirming…
              </>
            ) : (
              "Confirm purchase"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};