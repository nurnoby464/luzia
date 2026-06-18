"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  createPurchase,
  getAllPurchases,
} from "@/lib/redux/slices/purchaseSlice";
import { selectProducts } from "@/lib/redux/slices/productsSlice";
import { selectCategoryTree } from "@/lib/redux/slices/categorySlice";
import { selectVendor } from "@/lib/redux/slices/vendorSlice";
import { ICategory } from "@/lib/redux/types/category.type";
import {
  CreatePurchasePayload,
  PurchaseItem,
} from "@/lib/redux/types/purchase.type";
import { toast } from "@/lib/healper/toast";
import VendorSelector from "./VendorSelector";
import AddItemForm from "./AddItemForm";
import ItemsTable from "./ItemsTable";

type FormField =
  | {
      label: string;
      key: "purchaseDate";
      type: "date";
      required: true;
      placeholder?: never;
    }
  | {
      label: string;
      key: "lowStock" | "paidAmount";
      type: "number";
      placeholder: string;
      required?: never;
    }
  | {
      label: string;
      key: "note";
      type: "text";
      placeholder: string;
      required?: never;
    };

const PURCHASE_FIELDS: FormField[] = [
  { label: "Date", key: "purchaseDate", type: "date", required: true },
  //   {
  //     label: "Low Stock Alert",
  //     key: "lowStock",
  //     type: "number",
  //     placeholder: "Alert quantity",
  //   },
  { label: "Paid Amount", key: "paidAmount", type: "number", placeholder: "0" },
  { label: "Note", key: "note", type: "text", placeholder: "Optional note" },
];

interface FormData {
  vendorId: string;
  vendorName: string;
  vendorPhone: string;
  vendorEmail: string;
  purchaseDate: string;
  note: string;
  paidAmount: number;
  lowStock: string;
  items: PurchaseItem[];
}

type CurrentItem = PurchaseItem & { categoryName: string };

const EMPTY_ITEM: CurrentItem = {
  productId: "",
  categoryId: "",
  product_name: "",
  categoryName: "",
  quantity: 1,
  unit_price: 0,
  selling_price: 0,
  color: "",
  size: "",
  parentCategoryId: "",
  parentCategoryName: "",
  images: [],
};

interface Props {
  onClose: () => void;
}

export default function PurchaseFormModal({ onClose }: Props) {
  const dispatch = useAppDispatch();
  const vendors = useAppSelector(selectVendor);
  const products = useAppSelector(selectProducts);
  const categoryTree = useAppSelector(selectCategoryTree);

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    vendorId: "",
    vendorName: "",
    vendorPhone: "",
    vendorEmail: "",
    purchaseDate: new Date().toISOString().split("T")[0],
    note: "",
    paidAmount: 0,
    lowStock: "",
    items: [],
  });

  const [currentItem, setCurrentItem] = useState<CurrentItem>(EMPTY_ITEM);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  const [imageUploaderKey, setImageUploaderKey] = useState(0);

  // Leaf category tracking
  const [leafCategory, setLeafCategory] = useState<ICategory | null>(null);
  const [leafCategoryName, setLeafCategoryName] = useState("");
  const [parentCategoryId, setParentCategoryId] = useState("");
  const [parentCategoryName, setParentCategoryName] = useState("");

  const handleCategorySelect = (category: ICategory) => {
    setCurrentItem((prev) => ({
      ...prev,
      categoryId: category._id,
      categoryName: category.fullPath || category.name,
    }));
    setLeafCategory(category);
    setLeafCategoryName(category.name);
    if (category.parentId) {
      setParentCategoryId(category.parentId);
      setParentCategoryName(category.parentName || "");
    } else {
      setParentCategoryId("");
      setParentCategoryName("");
    }
  };

  const handleAddItem = () => {
    if (!currentItem.productId && !currentItem.product_name) {
      alert("Please select or enter a product name");
      return;
    }
    if (currentItem.quantity <= 0) return alert("Quantity must be > 0");
    if (currentItem.unit_price <= 0) return alert("Unit price must be > 0");
    if (currentItem.selling_price <= 0)
      return toast.error("Selling price must be > 0");
    if (!currentItem.color) return alert("Please select a color");
    if (currentItem.images.length === 0)
      return toast.error("Please upload at least one image");

    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          ...currentItem,
          categoryId: leafCategory?._id ?? "",
          categoryName: leafCategoryName || leafCategory?.name || "",
          parentCategoryId,
          parentCategoryName,
        },
      ],
    }));

    setCurrentItem({
      ...EMPTY_ITEM,
      productId: currentItem.productId,
      product_name: currentItem.product_name,
      categoryId: currentItem.categoryId,
      categoryName: currentItem.categoryName,
      parentCategoryId: currentItem.parentCategoryId,
      parentCategoryName: currentItem.parentCategoryName,
    });
    // setLeafCategory(null);
    // setLeafCategoryName("");
    setImagePreviews([]);
    setImageUploaderKey((k) => k + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendorName || !formData.vendorPhone)
      return alert("Fill in vendor details");
    if (formData.items.length === 0) return alert("Add at least one item");
    if (!formData.purchaseDate) return alert("Select a purchase date");

    const payload: CreatePurchasePayload = {
      vendor_id: formData.vendorId,
      vendorName: formData.vendorName,
      vendorPhone: formData.vendorPhone,
      vendorEmail: formData.vendorEmail,
      purchase_date: formData.purchaseDate,
      items: formData.items,
      paid_amount: formData.paidAmount,
      note: formData.note,
      low_stock_alert: formData.lowStock ? parseInt(formData.lowStock) : 0,
    };

    setSubmitting(true);
    const result = await dispatch(createPurchase(payload));
    setSubmitting(false);

    toast.fromThunk(result, "Purchase created successfully");
    if (createPurchase.fulfilled.match(result)) {
      dispatch(getAllPurchases({ page: 1, limit: 10 }));
      setCurrentItem(EMPTY_ITEM);
      setLeafCategory(null);
      setLeafCategoryName("");
      setImagePreviews([]);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center rounded-t-2xl z-10">
          <h2 className="text-lg font-semibold text-gray-800">
            Add New Purchase
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Vendor Section */}
          <section className="space-y-3">
            <SectionTitle>Vendor Information</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <VendorSelector
                vendorName={formData.vendorName}
                vendors={vendors}
                onChange={({
                  vendorId,
                  vendorName,
                  vendorPhone,
                  vendorEmail,
                }) =>
                  setFormData((p) => ({
                    ...p,
                    vendorId,
                    vendorName,
                    vendorPhone,
                    vendorEmail,
                  }))
                }
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.vendorPhone}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, vendorPhone: e.target.value }))
                  }
                  className="w-full border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
                  placeholder="Phone number"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.vendorEmail ?? ""}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, vendorEmail: e.target.value }))
                  }
                  className="w-full border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
                  placeholder="Email address"
                />
              </div>
            </div>
          </section>

          {/* Items Section */}
          <section className="space-y-3">
            <SectionTitle>Items</SectionTitle>
            <AddItemForm
              currentItem={currentItem}
              lowStock={formData.lowStock}
              onLowStockChange={(val) =>
                setFormData((p) => ({ ...p, lowStock: val }))
              }
              imagePreviews={imagePreviews}
              key={imageUploaderKey}
              uploading={uploading}
              products={products}
              categoryTree={categoryTree}
              showCategoryDropdown={showCategoryDropdown}
              onCategoryDropdownToggle={setShowCategoryDropdown}
              onItemChange={setCurrentItem}
              onCategorySelect={handleCategorySelect}
              onImageUploaded={(urls, previews) => {
                setCurrentItem((p) => ({
                  ...p,
                  images: [...p.images, ...urls],
                }));
                setImagePreviews((p) => [...p, ...previews]);
              }}
              onImageRemove={(idx) => {
                setCurrentItem((p) => ({
                  ...p,
                  images: p.images.filter((_, i) => i !== idx),
                }));
                setImagePreviews((p) => p.filter((_, i) => i !== idx));
              }}
              onUploadingChange={setUploading}
              onAddItem={handleAddItem}
            />
            <ItemsTable
              items={formData.items}
              onRemove={(idx) =>
                setFormData((p) => ({
                  ...p,
                  items: p.items.filter((_, i) => i !== idx),
                }))
              }
            />
          </section>

          {/* Meta Fields */}
          <section className="space-y-3">
            <SectionTitle>Purchase Details</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {PURCHASE_FIELDS.map(
                ({ label, key, type, placeholder, required }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    <input
                      type={type}
                      value={formData[key]}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, [key]: e.target.value }))
                      }
                      placeholder={placeholder}
                      required={required}
                      className="w-full border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
                    />
                  </div>
                ),
              )}
            </div>
          </section>

          {/* Total Summary */}
          {formData.items.length > 0 && (
            <div className="flex justify-end">
              <div className="bg-[#317c69]/5 border border-[#317c69]/20 rounded-xl px-5 py-3">
                <p className="text-xs text-gray-500 mb-0.5">Total Amount</p>
                <p className="text-xl font-bold text-[#317c69]">
                  ৳
                  {formData.items
                    .reduce((s, i) => s + i.unit_price * i.quantity, 0)
                    .toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#317c69] hover:bg-[#275348] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
            >
              {submitting && (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {submitting ? "Saving..." : "Add Purchase"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
      <span className="w-1 h-4 rounded-full bg-[#317c69] inline-block" />
      {children}
    </h3>
  );
}
