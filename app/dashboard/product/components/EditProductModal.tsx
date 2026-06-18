"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X, Camera } from "lucide-react";
import { toast } from "@/lib/healper/toast";
import { uploadImageToCloudinary } from "@/lib/healper/cloudinary";
import { formatBDPrice } from "@/lib/healper/formatPrice";
import {
  EditProductPayload,
  IProductVariantData,
} from "@/lib/redux/types/product.type";

type Props = {
  product: IProductVariantData;
  onClose: () => void;
  onSave: (data: EditProductPayload) => void;
  submitting?: boolean;
};

export function EditProductModal({
  product,
  onClose,
  onSave,
  submitting,
}: Props) {
  const [newSellingPrice, setNewSellingPrice] = useState(
    String(product.selling_price),
  );
  const [currentImage, setCurrentImage] = useState<string | null>(
    product.image ?? null,
  );
  const [imageChanged, setImageChanged] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [alertStock, setAlertStock] = useState(
    product.low_stock_alert ? String(product.low_stock_alert) : "",
  );

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("File is not an image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image exceeds 5MB limit");
      return;
    }

    try {
      setUploading(true);
      const res = await uploadImageToCloudinary(file, {
        folder: "rupbaan/product",
      });
      setCurrentImage(res.secure_url);
      setImageChanged(true);
      toast.success("Image uploaded");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setCurrentImage(null);
    setImageChanged(true);
  };

  const handleSave = () => {
    const price = Number(newSellingPrice.replace(/\D/g, "") || 0);
    if (!price) {
      toast.error("Selling price is required");
      return;
    }
    if (imageChanged && (currentImage === null || currentImage === undefined)) {
      console.log("current image", currentImage);
      toast.error("Product image is required");
      return;
    }
    onSave({
      variantId: product._id,
      sellingPrice: price,
      newImage: imageChanged ? currentImage : null,
      previousImage: product.image,
      alertStock: alertStock ? Number(alertStock) : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md flex flex-col max-h-[90dvh]">
        {/* Drag handle — mobile */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#E0E5F2]" />
        </div>

        {/* Header */}
        <div className="px-5 sm:px-6 py-3 border-b border-[#F4F7FE] flex items-center justify-between flex-shrink-0">
          <div>
            <p className="text-base sm:text-lg font-bold text-[#275348] truncate max-w-[220px]">
              {product.productName}
            </p>
            <h3 className="text-[#1B2559] text-xs">Edit Product</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#b7c5ee] hover:bg-[#F4F7FE] hover:text-[#1B2559] transition-colors cursor-pointer flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 sm:py-5 space-y-4 flex-1">
          {/* Info grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Color", value: product.color ?? "—" },
              { label: "Size", value: product.size ?? "—" },
              { label: "Stock", value: String(product.stock) },
              {
                label: "Purchase Price",
                value: formatBDPrice(product.buying_price),
              },
            ].map((field) => (
              <div
                key={field.label}
                className="bg-[#F4F7FE] rounded-xl px-3 sm:px-4 py-2.5"
              >
                <p className="text-xs text-[#7a89b4] mb-0.5">{field.label}</p>
                <p className="font-semibold text-[#1B2559] text-xs sm:text-sm truncate">
                  {field.value}
                </p>
              </div>
            ))}
          </div>

          {/* Image section */}
          <div>
            <label className="block text-xs font-semibold text-[#1B2559] mb-2">
              Product Image{" "}
              <span className="text-[#A3AED0] font-normal">(optional)</span>
            </label>

            <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-[#F4F7FE] border-2 border-[#E0E5F2]">
              {/* Image or placeholder */}
              {currentImage ? (
                <Image
                  src={currentImage}
                  alt="Product"
                  fill
                  sizes="(max-width: 640px) 100vw, 448px"
                  loading="eager"
                  className="object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#A3AED0]">
                  <ImagePlus className="w-7 h-7" />
                  <p className="text-xs">No image</p>
                </div>
              )}

              {/* Overlay controls */}
              <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-end justify-between p-2.5">
                {/* Change / Upload button */}
                <label className="cursor-pointer">
                  <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-[#1B2559] text-xs font-semibold px-3 py-1.5 rounded-lg shadow hover:bg-white transition-colors">
                    {uploading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Uploading…
                      </>
                    ) : (
                      <>
                        <Camera className="w-3.5 h-3.5" />
                        {currentImage ? "Change" : "Upload"}
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                    disabled={uploading}
                  />
                </label>

                {/* Remove button — only if image exists */}
                {currentImage && (
                  <button
                    onClick={handleRemoveImage}
                    className="w-7 h-7 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-white shadow transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {imageChanged && (
              <p className="text-[11px] text-amber-600 mt-1.5">
                ⚠ Image has been changed
              </p>
            )}
          </div>

          {/* Selling price */}
          <div>
            <label className="block text-xs font-semibold text-[#1B2559] mb-2">
              Selling Price <span className="text-[#4318FF]">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={Number(
                newSellingPrice.replace(/\D/g, "") || 0,
              ).toLocaleString()}
              onChange={(e) =>
                setNewSellingPrice(e.target.value.replace(/\D/g, ""))
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E5F2] focus:border-[#49b49a] focus:outline-none text-[#1B2559] font-semibold text-sm transition-colors"
              placeholder="0"
            />
          </div>

          {/* Alert Stock */}
          <div>
            <label className="block text-xs font-semibold text-[#1B2559] mb-2">
              Alert Stock{" "}
              <span className="text-[#A3AED0] font-normal">(optional)</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={alertStock}
              onChange={(e) => setAlertStock(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 5"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E0E5F2] focus:border-[#49b49a] focus:outline-none text-[#1B2559] font-semibold text-sm transition-colors"
            />
            <p className="text-[11px] text-[#A3AED0] mt-1.5">
              Get alerted when stock drops below this number
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#F4F7FE] flex gap-3 flex-shrink-0 border-t border-[#E0E5F2]">
          <button
            onClick={onClose}
            className="flex-1 py-3 sm:py-2.5 rounded-xl border-2 border-[#E0E5F2] text-[#A3AED0] font-semibold text-sm hover:border-[#A3AED0] hover:text-[#1B2559] transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={submitting || uploading}
            className="flex-1 py-3 sm:py-2.5 rounded-xl bg-[#275348] text-white font-semibold text-sm hover:bg-[#307765] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Saving…
              </span>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
