"use client";

import { ICatchError } from "@/lib/redux/types/global";
import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";

// Types matching backend schema
interface Banner {
  _id: string;
  text?: string | null;
  imageUrl: string;
  imagePublicId?: string;
  active: boolean;
  order: number;
  linkUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: Banner | Banner[] | null;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// API Service using Fetch
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const fetchRequest = async <T,>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Something went wrong");
  }

  return response.json();
};

const bannerApi = {
  // Get all banners (admin)
  getAllBanners: async (params?: {
    active?: boolean;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }): Promise<ApiResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.active !== undefined)
      queryParams.append("active", String(params.active));
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.limit) queryParams.append("limit", String(params.limit));
    if (params?.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params?.sortOrder) queryParams.append("sortOrder", params.sortOrder);

    const queryString = queryParams.toString();
    return fetchRequest(`/banners${queryString ? `?${queryString}` : ""}`);
  },

  // Get active banners for frontend
  getActiveBanners: async (): Promise<{
    success: boolean;
    data: Banner[];
    count: number;
  }> => {
    return fetchRequest("/banners/active");
  },

  // Create banner
  createBanner: async (data: Partial<Banner>): Promise<ApiResponse> => {
    return fetchRequest("/banners", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Update banner
  updateBanner: async (
    id: string,
    data: Partial<Banner>,
  ): Promise<ApiResponse> => {
    return fetchRequest(`/banners/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Delete banner
  deleteBanner: async (id: string): Promise<ApiResponse> => {
    return fetchRequest(`/banners/${id}`, {
      method: "DELETE",
    });
  },

  // Toggle banner status
  toggleBannerStatus: async (id: string): Promise<ApiResponse> => {
    return fetchRequest(`/banners/${id}/toggle`, {
      method: "PATCH",
    });
  },

  // Bulk update orders
  bulkUpdateOrders: async (
    banners: { id: string; order: number }[],
  ): Promise<ApiResponse> => {
    return fetchRequest("/banners/bulk/update-orders", {
      method: "POST",
      body: JSON.stringify({ banners }),
    });
  },

  // Delete multiple banners
  deleteMultipleBanners: async (ids: string[]): Promise<ApiResponse> => {
    return fetchRequest("/banners/bulk/delete", {
      method: "POST",
      body: JSON.stringify({ ids }),
    });
  },
};

// Cloudinary upload utility using Fetch
const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "banner_upload",
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to upload image to Cloudinary");
  }

  const data = await response.json();
  return data.secure_url;
};

export default function BannerManagement() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedBanners, setSelectedBanners] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Fetch banners on component mount
  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await bannerApi.getAllBanners({
        sortBy: "order",
        sortOrder: "asc",
      });
      if (response.success && response.data) {
        setBanners(response.data as Banner[]);
      }
    } catch (error) {
      console.error("Failed to fetch banners:", error);
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  // Handle create/update banner
  const handleSaveBanner = async (bannerData: Partial<Banner>) => {
    try {
      if (modalMode === "add") {
        const response = await bannerApi.createBanner(bannerData);
        if (response.success) {
          toast.success("Banner created successfully");
          await fetchBanners();
        }
      } else if (modalMode === "edit" && editingBanner) {
        const response = await bannerApi.updateBanner(
          editingBanner._id,
          bannerData,
        );
        if (response.success) {
          toast.success("Banner updated successfully");
          await fetchBanners();
        }
      }
      setIsModalOpen(false);
      setEditingBanner(null);
    } catch (error) {
      console.error("Failed to save banner:", error);
      const err = error as ICatchError;
      toast.error(err.message || "Failed to save banner");
    }
  };

  // Handle delete banner
  const handleDeleteBanner = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;

    try {
      const response = await bannerApi.deleteBanner(id);
      if (response.success) {
        toast.success("Banner deleted successfully");
        await fetchBanners();
      }
    } catch (error) {
      console.error("Failed to delete banner:", error);
      toast.error("Failed to delete banner");
    }
  };

  // Handle toggle active status
  const handleToggleActive = async (id: string) => {
    try {
      const response = await bannerApi.toggleBannerStatus(id);
      if (response.success) {
        const banner = response.data;
        const isActive = banner && !Array.isArray(banner) ? banner.active : null
        toast.success(
          `Banner ${isActive ? "activated" : "deactivated"}`,
        );
        await fetchBanners();
      }
    } catch (error) {
      console.error("Failed to toggle banner status:", error);
      toast.error("Failed to update banner status");
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedBanners.length === 0) {
      toast.error("No banners selected");
      return;
    }

    if (!confirm(`Delete ${selectedBanners.length} banner(s)?`)) return;

    try {
      const response = await bannerApi.deleteMultipleBanners(selectedBanners);
      if (response.success) {
        toast.success("Banner deleted successfully");
        setSelectedBanners([]);
        await fetchBanners();
      }
    } catch (error) {
      console.error("Failed to delete banners:", error);
      toast.error("Failed to delete banners");
    }
  };

  // Handle drag and drop reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const draggedBanner = banners[draggedIndex];
    const targetBanner = banners[index];

    if (draggedBanner.order !== targetBanner.order) {
      const updatedBanners = [...banners];
      updatedBanners[draggedIndex] = targetBanner;
      updatedBanners[index] = draggedBanner;

      // Update orders
      const orderUpdates = updatedBanners.map((banner, idx) => ({
        id: banner._id,
        order: idx + 1,
      }));

      setBanners(updatedBanners);
      setDraggedIndex(index);

      // Save orders to backend
      bannerApi.bulkUpdateOrders(orderUpdates).catch(console.error);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Banner Modal Component
  // Banner Modal Component with fixed date handling
  // Banner Modal Component with proper timezone handling
  const BannerModal = () => {
    const [formData, setFormData] = useState<Partial<Banner>>({
      text: "",
      imageUrl: "",
      active: false,
      order: banners.length + 1,
      linkUrl: "",
      startDate: null,
      endDate: null,
    });
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (modalMode === "edit" && editingBanner) {
        setFormData({
          text: editingBanner.text,
          imageUrl: editingBanner.imageUrl,
          active: editingBanner.active,
          order: editingBanner.order,
          linkUrl: editingBanner.linkUrl,
          startDate: editingBanner.startDate,
          endDate: editingBanner.endDate,
        });
      } else {
        setFormData({
          text: "",
          imageUrl: "",
          active: false,
          order: banners.length + 1,
          linkUrl: "",
          startDate: null,
          endDate: null,
        });
      }
    }, [modalMode, editingBanner, banners.length]);

    // Helper function to format date for datetime-local input (local time)
    const formatDateForInput = (date: string | null | undefined): string => {
      if (!date) return "";
      try {
        const d = new Date(date);
        // Get local time components
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");

        return `${year}-${month}-${day}T${hours}:${minutes}`;
      } catch {
        return "";
      }
    };

    // Helper function to convert local datetime to UTC for storage
    const localToUTC = (localDateTime: string): string => {
      if (!localDateTime) return "";

      // Create date object from local datetime string
      const [date, time] = localDateTime.split("T");
      const [year, month, day] = date.split("-");
      const [hours, minutes] = time.split(":");

      // Create date in local time
      const localDate = new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        parseInt(hours),
        parseInt(minutes),
      );

      // Convert to UTC ISO string
      return localDate.toISOString();
    };

    // Helper function to convert UTC from database to local datetime string
    const utcToLocal = (utcDate: string | null | undefined): string => {
      if (!utcDate) return "";

      const date = new Date(utcDate);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");

      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const handleDateChange = (
      value: string,
      field: "startDate" | "endDate",
    ) => {
      if (!value) {
        setFormData({ ...formData, [field]: null });
        return;
      }

      try {
        // Convert local datetime to UTC for storage
        const utcDate = localToUTC(value);
        setFormData({ ...formData, [field]: utcDate });
      } catch {
        setFormData({ ...formData, [field]: null });
      }
    };

    const handleImageUpload = async (
      e: React.ChangeEvent<HTMLInputElement>,
    ) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      setUploading(true);
      try {
        const imageUrl = await uploadToCloudinary(file);
        setFormData({ ...formData, imageUrl });
        toast.success("Image uploaded successfully");
      } catch (error) {
        console.error("Upload failed:", error);
        toast.error("Failed to upload image");
      } finally {
        setUploading(false);
      }
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();

      if (!formData.imageUrl) {
        toast.error("Banner image is required");
        return;
      }

      handleSaveBanner(formData);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4">
            <h3 className="text-xl font-semibold text-gray-800">
              {modalMode === "add" ? "Add New Banner" : "Edit Banner"}
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Banner Image <span className="text-red-500">*</span>
              </label>
              {formData.imageUrl && (
                <div className="relative mb-3">
                  <Image
                    loading="lazy"
                    width={150}
                    height={150}
                    src={formData.imageUrl}
                    alt="Banner preview"
                    className="w-full h-48 object-contain object-top rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, imageUrl: "" })}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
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
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-[#4a7a6e] hover:text-[#4a7a6e] transition-colors disabled:opacity-50"
              >
                {uploading
                  ? "Uploading..."
                  : formData.imageUrl
                    ? "Change Image"
                    : "Click to Upload Image"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <p className="text-xs text-gray-500 mt-1">
                Supported: JPG, PNG, GIF (Max 5MB)
              </p>
            </div>

            {/* Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Banner Text (Optional)
              </label>
              <textarea
                value={formData.text || ""}
                onChange={(e) =>
                  setFormData({ ...formData, text: e.target.value })
                }
                rows={3}
                className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4a7a6e] focus:border-transparent"
                placeholder="Enter banner text..."
              />
            </div>

            {/* Link URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Link URL (Optional)
              </label>
              <input
                type="url"
                value={formData.linkUrl || ""}
                onChange={(e) =>
                  setFormData({ ...formData, linkUrl: e.target.value })
                }
                className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4a7a6e] focus:border-transparent"
                placeholder="https://example.com"
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="active"
                checked={formData.active || false}
                onChange={(e) =>
                  setFormData({ ...formData, active: e.target.checked })
                }
                className="w-4 h-4 text-[#4a7a6e] focus:ring-[#4a7a6e] border-gray-300 rounded"
              />
              <label htmlFor="active" className="ml-2 text-sm text-gray-700">
                Active (display on website)
              </label>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={utcToLocal(formData.startDate)}
                  onChange={(e) =>
                    handleDateChange(e.target.value, "startDate")
                  }
                  className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4a7a6e]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={utcToLocal(formData.endDate)}
                  onChange={(e) => handleDateChange(e.target.value, "endDate")}
                  className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4a7a6e]"
                />
              </div>
            </div>

            {/* Display formatted dates in local time */}
            {(formData.startDate || formData.endDate) && (
              <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded space-y-1">
                {formData.startDate && (
                  <div>
                    📅 Start: {new Date(formData.startDate).toLocaleString()}
                  </div>
                )}
                {formData.endDate && (
                  <div>
                    📅 End: {new Date(formData.endDate).toLocaleString()}
                  </div>
                )}
              </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={!formData.imageUrl || uploading}
                className="flex-1 bg-[#4a7a6e] text-white py-2 rounded-lg hover:bg-[#3a6a5e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {modalMode === "add" ? "Create Banner" : "Update Banner"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingBanner(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4a7a6e] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading banners...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Banner Management
              </h1>
              <p className="mt-2 text-gray-600">
                Manage your website banners with scheduling and ordering
              </p>
            </div>
            <button
              onClick={() => {
                setModalMode("add");
                setEditingBanner(null);
                setIsModalOpen(true);
              }}
              className="bg-[#4a7a6e] text-white px-6 py-2 rounded-lg hover:bg-[#3a6a5e] transition-colors flex items-center gap-2"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add New Banner
            </button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedBanners.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex justify-between items-center">
            <span className="text-gray-700">
              {selectedBanners.length} banner(s) selected
            </span>
            <button
              onClick={handleBulkDelete}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              Delete Selected
            </button>
          </div>
        )}

        {/* Banners Grid */}
        <div className="grid grid-cols-1 gap-4">
          {banners.map((banner, index) => (
            <div
              key={banner._id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`bg-white rounded-lg shadow-sm border-2 transition-all ${
                selectedBanners.includes(banner._id)
                  ? "border-[#4a7a6e] bg-[#f0f7f5]"
                  : "border-gray-200"
              } ${draggedIndex === index ? "opacity-50" : ""}`}
            >
              <div className="p-4 flex items-center gap-4">
                {/* Drag Handle */}
                <div className="cursor-move text-gray-400 hover:text-gray-600">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 8h16M4 16h16"
                    />
                  </svg>
                </div>

                {/* Select Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedBanners.includes(banner._id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedBanners([...selectedBanners, banner._id]);
                    } else {
                      setSelectedBanners(
                        selectedBanners.filter((id) => id !== banner._id),
                      );
                    }
                  }}
                  className="w-5 h-5 text-[#4a7a6e] focus:ring-[#4a7a6e]"
                />

                {/* Banner Preview */}
                <div className="w-32 h-20 shrink-0">
                  <Image
                    loading="lazy"
                    width={150}
                    height={150}
                    src={banner.imageUrl}
                    alt={banner.text || "Banner"}
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>

                {/* Banner Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        banner.active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {banner.active ? "Active" : "Inactive"}
                    </span>
                    <span className="text-xs text-gray-500">
                      Order: {banner.order}
                    </span>
                    {banner.startDate && (
                      <span className="text-xs text-gray-500">
                        From: {new Date(banner.startDate).toLocaleDateString()}
                      </span>
                    )}
                    {banner.endDate && (
                      <span className="text-xs text-gray-500">
                        To: {new Date(banner.endDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-900 font-medium truncate">
                    {banner.text || "No text"}
                  </p>
                  {banner.linkUrl && (
                    <p className="text-sm text-blue-600 truncate">
                      {banner.linkUrl}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(banner._id)}
                    className={`p-2 rounded-lg transition-colors ${
                      banner.active
                        ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                    title={banner.active ? "Deactivate" : "Activate"}
                  >
                    {banner.active ? "🔴" : "🟢"}
                  </button>
                  <button
                    onClick={() => {
                      setModalMode("edit");
                      setEditingBanner(banner);
                      setIsModalOpen(true);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner._id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}

          {banners.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-500">
               {` No banners found. Click "Add New Banner" to create one.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && <BannerModal />}
    </div>
  );
}
