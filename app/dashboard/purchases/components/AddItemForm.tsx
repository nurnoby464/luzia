"use client";

import { PurchaseItem } from "@/lib/redux/types/purchase.type";
import { ICategory } from "@/lib/redux/types/category.type";
import ProductSelector from "./ProductSelector";
import CategorySelector from "./CategorySelector";
import ImageUploader from "./ImageUploader";
import { IProduct } from "@/lib/redux/types/product.type";

const COLOR_OPTIONS = [
  "Red",
  "Blue",
  "Green",
  "Yellow",
  "Black",
  "White",
  "Purple",
  "Orange",
  "Pink",
  "Brown",
  "Gold",
  "Silver",
];

type NumericField =
  | { label: string; key: "quantity"; min: 1; placeholder: "1" }
  | { label: string; key: "unit_price"; min: 0; placeholder: "0" }
  | { label: string; key: "selling_price"; min: 0; placeholder: "0" };

const NUMERIC_FIELDS: NumericField[] = [
  { label: "Quantity", key: "quantity", min: 1, placeholder: "1" },
  { label: "Unit Price", key: "unit_price", min: 0, placeholder: "0" },
  { label: "Selling Price", key: "selling_price", min: 0, placeholder: "0" },
];

interface Props {
  currentItem: PurchaseItem & { categoryName: string };
  imagePreviews: string[];
  uploading: boolean;
  products: IProduct[];
  categoryTree: ICategory[];
  showCategoryDropdown: boolean;
  lowStock: string;
  onLowStockChange: (val: string) => void;
  onCategoryDropdownToggle: (open: boolean) => void;
  onItemChange: (item: PurchaseItem & { categoryName: string }) => void;
  onCategorySelect: (category: ICategory) => void;
  onImageUploaded: (urls: string[], previews: string[]) => void;
  onImageRemove: (index: number) => void;
  onUploadingChange: (uploading: boolean) => void;
  onAddItem: () => void;
}

export default function AddItemForm({
  currentItem,
  imagePreviews,
  
  uploading,
  products,
  categoryTree,
  showCategoryDropdown,
  lowStock,
  onLowStockChange,
  onCategoryDropdownToggle,
  onItemChange,
  onCategorySelect,
  onImageUploaded,
  onImageRemove,
  onUploadingChange,
  onAddItem,
}: Props) {
  return (
    <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-4 space-y-4">
      {/* Row 1: Product, Category, Color, Size */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <ProductSelector
          value={currentItem.product_name}
          products={products}
          onChange={(value) =>
            onItemChange({ ...currentItem, product_name: value, productId: "" })
          }
          onSelect={(product) =>
            onItemChange({
              ...currentItem,
              productId: product._id,
              product_name: product.name,
            })
          }
        />

        <CategorySelector
          value={currentItem.categoryName}
          categoryTree={categoryTree}
          open={showCategoryDropdown}
          onOpen={onCategoryDropdownToggle}
          onSelect={onCategorySelect}
          onChange={(value) =>
            onItemChange({
              ...currentItem,
              categoryName: value,
              categoryId: "",
              parentCategoryId: "",
              parentCategoryName: "",
            })
          }
        />

        {/* Color */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Color <span className="text-red-400">*</span>
          </label>
          <select
            value={currentItem.color}
            onChange={(e) =>
              onItemChange({ ...currentItem, color: e.target.value })
            }
            className="w-full border border-gray-200 text-gray-700 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
          >
            <option value="">Select Color</option>
            {COLOR_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Size */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Size
          </label>
          <input
            type="text"
            value={currentItem.size}
            onChange={(e) =>
              onItemChange({ ...currentItem, size: e.target.value })
            }
            className="w-full border border-gray-200 text-gray-700 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
            placeholder="e.g., M, L, XL"
          />
        </div>
      </div>

      {/* Row 2: Qty, Unit Price, Selling Price */}
      <div className="grid grid-cols-3 gap-3">
        {NUMERIC_FIELDS.map(({ label, key, min, placeholder }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {label} <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              value={currentItem[key]}
              onChange={(e) =>
                onItemChange({
                  ...currentItem,
                  [key]: parseInt(e.target.value) || 0,
                })
              }
              min={min}
              placeholder={placeholder}
              className="w-full border border-gray-200 text-gray-700 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
            />
          </div>
        ))}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Low Stock Alert
          </label>
          <input
            type="number"
            value={lowStock}
            onChange={(e) => onLowStockChange(e.target.value)}
            placeholder="Alert quantity"
            className="w-full border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#317c69]/30 focus:border-[#317c69] transition"
          />
        </div>
      </div>

      {/* Image Uploader */}
      <ImageUploader
        previews={imagePreviews}
        uploading={uploading}
        onUploaded={onImageUploaded}
        onRemove={onImageRemove}
        onUploadingChange={onUploadingChange}
      />

      {/* Add Item Button */}
      <button
        type="button"
        disabled={uploading}
        onClick={onAddItem}
        className="inline-flex items-center gap-2 bg-[#317c69] hover:bg-[#275348] disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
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
        Add Item
      </button>
    </div>
  );
}
