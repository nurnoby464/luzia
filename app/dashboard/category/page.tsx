"use client";

import { useMemo, useState, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  Search,
  Plus,
  Trash2,
  FolderTree,
  FolderOpen,
  X,
  AlertCircle,
  Image as ImageIcon,
  Upload,
  Trash,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  createCategory,
  deleteCategory,
  getCategoryTree,
  selectCategoryLoading,
  selectCategorySubmitting,
  selectCategoryTree,
  updateCategory,
} from "@/lib/redux/slices/categorySlice";
import { ICategory } from "@/lib/redux/types/category.type";
import { uploadImageToCloudinary } from "@/lib/healper/cloudinary";
import { useDebounce } from "@/lib/healper/useDebounce";
import Image from "next/image";

interface CategoryTreeNode extends ICategory {
  children: CategoryTreeNode[];
}

export default function CategoryManager() {
  const dispatch = useAppDispatch();
  const categoryTree = useAppSelector(selectCategoryTree);
  console.log("category tree in dashboard",categoryTree)
  const loading = useAppSelector(selectCategoryLoading);
  const submitting = useAppSelector(selectCategorySubmitting);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryImage, setNewCategoryImage] = useState<File | null>(null);
  const [newCategoryImagePreview, setNewCategoryImagePreview] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [tempImageFile, setTempImageFile] = useState<File | null>(null);
  const [tempImagePreview, setTempImagePreview] = useState("");

  const debouncedSearch = useDebounce({ value: searchQuery, delay: 500 });

  // Load categories from API
  // Replace your existing search useEffect with this
  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearch.trim()) {
        // If search is empty, load full tree
        setIsSearching(true);
        await dispatch(getCategoryTree({ search: "" }));
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      await dispatch(getCategoryTree({ search: debouncedSearch }));
      setIsSearching(false);
    };

    performSearch();
  }, [debouncedSearch, dispatch]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return categoryTree.filter((item) =>
      (item.fullPath || item.name)
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
    );
  }, [categoryTree, searchQuery]);

  // Get selected category
  const selectedCategory = categoryTree?.find(
    (item) => item._id === selectedId,
  );

  // Handle add category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      showToast("error", "Category name cannot be empty");
      return;
    }

    try {
      let imageUrl = null;

      if (newCategoryImage) {
        const cloudinaryResponse = await uploadImageToCloudinary(
          newCategoryImage,
          {
            folder: `categories/${selectedId || "root"}`,
          },
        );
        imageUrl = cloudinaryResponse.secure_url;
      }

      const result = await dispatch(
        createCategory({
          name: newCategoryName,
          parent_id: selectedId || undefined,
          image: imageUrl,
        }),
      );

      if (createCategory.fulfilled.match(result)) {
        await dispatch(getCategoryTree());

        if (selectedId) {
          setExpandedNodes((prev) => new Set(prev).add(selectedId));
        }

        showToast(
          "success",
          `Category "${newCategoryName}" added successfully`,
        );
        setNewCategoryName("");
        setNewCategoryImage(null);
        setNewCategoryImagePreview("");
      }

      if (createCategory.rejected.match(result)) {
        const errorMessage =
          (result.payload as string) || "Failed to add category";
        showToast("error", errorMessage);
      }
    } catch (error) {
      showToast("error", "An unexpected error occurred");
    }
  };

  // Handle image file selection for new category
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewCategoryImage(file);
      const preview = URL.createObjectURL(file);
      setNewCategoryImagePreview(preview);
    }
  };

  // Handle image update for existing category
  const handleImageUpdate = async () => {
    if (!editingImage || !tempImageFile) return;

    try {
      const cloudinaryResponse = await uploadImageToCloudinary(tempImageFile, {
        folder: `categories/update`,
      });

      await dispatch(
        updateCategory({
          id: editingImage,
          data: { image: cloudinaryResponse.secure_url },
        }),
      ).unwrap();

      await dispatch(getCategoryTree());

      showToast("success", "Category image updated successfully");
      setEditingImage(null);
      setTempImageFile(null);
      setTempImagePreview("");
    } catch (error) {
      showToast("error", "Failed to update image");
    }
  };

  // Handle delete category
  const handleDelete = async (id: string) => {
    try {
      const result = await dispatch(deleteCategory(id));

      if (deleteCategory.fulfilled.match(result)) {
        await dispatch(getCategoryTree());
        if (selectedId === id) setSelectedId(null);
        showToast("success", "Category deleted successfully");
      }

      if (deleteCategory.rejected.match(result)) {
        const errorMessage =
          (result.payload as string) || "Failed to delete category";
        showToast("error", errorMessage);
      }
    } finally {
      setShowDeleteConfirm(null);
    }
  };

  // Toggle expand/collapse
  const toggleExpand = (id: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Show toast notification
  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Clear search and select category
  const handleSearchSelect = (id: string) => {
    setSelectedId(id);
    setSearchQuery("");
  };

  // Build tree structure from flat data
  const buildTreeFromFlat = (
    flatCategories: ICategory[],
  ): CategoryTreeNode[] => {
    const categoryMap = new Map<string, CategoryTreeNode>();
    const roots: CategoryTreeNode[] = [];

    flatCategories.forEach((cat) => {
      categoryMap.set(cat._id, {
        ...cat,
        children: [],
        fullPath: cat.fullPath || cat.name,
        ancestors: cat.ancestors || [],
      });
    });

    flatCategories.forEach((cat) => {
      const category = categoryMap.get(cat._id);
      if (!category) return;

      const parentId = cat.parentId || cat.parent_id;
      if (parentId && categoryMap.has(parentId)) {
        const parent = categoryMap.get(parentId);
        if (parent) {
          parent.children.push(category);
        }
      } else {
        roots.push(category);
      }
    });

    return roots;
  };

  const renderCategoryTree = (
    items: CategoryTreeNode[],
    level: number = 0,
  ): React.ReactNode => {
    return items.map((item) => {
      const isExpanded = expandedNodes.has(item._id);
      const hasChildren = item.children && item.children.length > 0;
      const isSelected = selectedId === item._id;

      return (
        <div key={item._id} className="select-none">
          <div
            className={`
              group relative flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer
              transition-all duration-200 ease-out
              ${
                isSelected
                  ? "bg-indigo-50 border-l-4 border-indigo-500 shadow-sm"
                  : "hover:bg-gray-50 border-l-4 border-transparent"
              }
            `}
            style={{ marginLeft: `${level * 24}px` }}
          >
            {hasChildren && (
              <button
                onClick={() => toggleExpand(item._id)}
                className="flex-shrink-0 p-0.5 rounded-md hover:bg-gray-200 transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>
            )}
            {!hasChildren && <div className="w-5" />}

            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                width={150} height={150} 
                loading="lazy"
                className="w-6 h-6 rounded object-cover flex-shrink-0"
              />
            ) : (
              <FolderTree className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}

            <div
              onClick={() => setSelectedId(item._id)}
              className="flex-1 text-sm font-medium text-gray-900 py-1"
            >
              {item.name}
              {hasChildren && (
                <span className="ml-2 text-xs text-gray-400 font-normal">
                  ({item.children.length})
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => {
                  setEditingImage(item._id);
                  setTempImagePreview("");
                  setTempImageFile(null);
                }}
                className="p-1.5 rounded-md hover:bg-blue-100 text-gray-400 hover:text-blue-600"
                title="Add/Edit image"
              >
                <ImageIcon className="w-3.5 h-3.5" />
              </button>
              {showDeleteConfirm === item._id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-xs bg-red-500 text-white px-2 py-1 rounded-md hover:bg-red-600 transition"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-md hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(item._id)}
                  className="p-1.5 rounded-md hover:bg-red-100 text-gray-400 hover:text-red-600"
                  title="Delete category"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {hasChildren && isExpanded && (
            <div className="ml-2">
              {renderCategoryTree(item.children, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const treeData = useMemo(
    () => buildTreeFromFlat(categoryTree),
    [categoryTree],
  );

  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center">
  //       <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-indigo-50/30">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${
              toastMessage.type === "success"
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {toastMessage.type === "success" ? (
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Image Editor Modal */}
      {editingImage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Edit Category Image
              </h3>
              <button
                onClick={() => setEditingImage(null)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {tempImagePreview && (
              <div className="mb-4">
                <Image
                width={150} height={150} loading="lazy"
                  src={tempImagePreview}
                  alt="Preview"
                  className="w-32 h-32 rounded-lg object-cover mx-auto border"
                />
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload New Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setTempImageFile(file);
                    setTempImagePreview(URL.createObjectURL(file));
                  }
                }}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditingImage(null);
                  setTempImageFile(null);
                  setTempImagePreview("");
                }}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleImageUpdate}
                disabled={!tempImageFile || submitting}
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  "Save Image"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-indigo-800 bg-clip-text text-transparent">
            Category Manager
          </h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* LEFT PANEL - Category Tree */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <FolderTree className="w-5 h-5 text-indigo-500" />
                <h2 className="font-semibold text-gray-800">Category Tree</h2>
                <span className="text-xs text-gray-400 ml-auto bg-gray-100 px-2 py-0.5 rounded-full">
                  {categoryTree?.length || 0} items
                </span>
              </div>
            </div>
            <div className="p-4 max-h-[70vh] overflow-y-auto custom-scroll">
              {categoryTree.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <FolderTree className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No categories yet</p>
                  <p className="text-xs">Add a root category to start</p>
                </div>
              ) : (
                renderCategoryTree(treeData, 0)
              )}
            </div>
          </div>

          {/* RIGHT PANEL - Management Controls */}
          <div className="space-y-6">
            {/* Selected Parent Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                  Selected Parent
                </h3>
              </div>
              <div
                className={`
                  rounded-xl p-4 transition-all
                  ${
                    selectedCategory
                      ? "bg-indigo-50 border border-indigo-200"
                      : "bg-gray-50 border border-gray-200"
                  }
                `}
              >
                {selectedCategory ? (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <FolderOpen className="w-5 h-5 text-indigo-500" />
                      <span className="font-medium text-gray-800 text-sm break-all">
                        {selectedCategory.fullPath || selectedCategory.name}
                      </span>
                    </div>
                    <button
                      onClick={() => setSelectedId(null)}
                      className="text-xs text-gray-400 hover:text-gray-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-gray-500">
                    <FolderTree className="w-5 h-5 text-gray-300" />
                    <span className="text-sm">
                      No category selected (will add as root)
                    </span>
                  </div>
                )}
              </div>
              {selectedCategory && (
                <p className="text-xs text-indigo-600 mt-2 flex items-center gap-1">
                  <Plus className="w-3 h-3" />
                  New sub-category will be added under this parent
                </p>
              )}
            </div>

            {/* Search Section */}
            {/* Search Section */}
<div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
    <Search className="w-4 h-4 text-gray-400" />
    Search Categories
  </label>
  <div className="relative">
    <input
      type="text"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Search by name or path (e.g., 'men', 'saree')"
      className="w-full px-4 py-2.5 pl-10 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition text-sm text-gray-900 bg-white"
    />
    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
  </div>

  {/* Show loading or results */}
  {searchQuery && (
    <div className="mt-3 border border-gray-100 rounded-xl max-h-52 overflow-y-auto custom-scroll bg-gray-50">
      {isSearching ? (
        <div className="px-4 py-8 text-center text-gray-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
          Searching...
        </div>
      ) : categoryTree.length > 0 ? (
        categoryTree.map((item) => (
          <div
            key={item._id}
            onClick={() => {
              setSelectedId(item._id);
              setSearchQuery("");
              dispatch(getCategoryTree({ search: "" })); // Clear search and reload full tree
              // Auto-expand parent nodes
              if (item.parentId) {
                // You may want to expand parent nodes here
              }
            }}
            className="px-4 py-2.5 hover:bg-indigo-50 cursor-pointer transition flex items-center gap-2 border-b border-gray-100 last:border-0"
          >
            {item.image ? (
              <img
                src={item.image}
                alt=""
                className="w-5 h-5 rounded object-cover"
              />
            ) : (
              <FolderTree className="w-4 h-4 text-gray-400" />
            )}
            <span className="text-sm text-gray-700">
              {item.fullPath || item.name}
            </span>
          </div>
        ))
      ) : (
        <div className="px-4 py-8 text-center text-gray-400 text-sm">
         {` No categories matching "{searchQuery}"`}
        </div>
      )}
    </div>
  )}
</div>

            {/* Add New Category */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Category Name
              </label>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
                placeholder="e.g., Footwear, Accessories, Winter Wear"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none transition text-sm text-gray-900 bg-white mb-3"
              />

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category Image (Optional)
              </label>

              {/* Image Preview for new category */}
              {newCategoryImagePreview && (
                <div className="mb-3 flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <img
                    src={newCategoryImagePreview}
                    alt="Preview"
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <button
                    onClick={() => {
                      setNewCategoryImage(null);
                      setNewCategoryImagePreview("");
                    }}
                    className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                  >
                    <Trash className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              )}

              <div className="flex gap-2">
                <label className="flex-1 cursor-pointer bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl transition flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">Choose Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                onClick={handleAddCategory}
                disabled={submitting}
                className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {selectedId ? "Add Sub-category" : "Add Root Category"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
