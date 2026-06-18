"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  getMe,
  selectUser,
  updatePassword,
} from "@/lib/redux/slices/authSlice";
import { useEffect, useState, useCallback } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Edit2,
  MapPin,
  Briefcase,
  Building,
  Calendar as CalendarIcon,
  Save,
  X,
} from "lucide-react";
import { toast } from "@/lib/healper/toast";
import {
  ICustomerUser,
  IStaffUser,
  IUser,
  IAddress,
} from "@/lib/redux/types/auth.types";
import { uploadImageToCloudinary } from "@/lib/healper/cloudinary";
import { privateHeader } from "@/lib/redux/services/api";
import { formatDateForInput } from "@/lib/healper/helper";

import { ProfileImageSection } from "./components/ProfileImageSection";
import { ProfileInfoSection } from "./components/ProfileInfoSection";
import { PasswordForm } from "./components/PasswordForm";
import { InfoField } from "./components/InfoField";

// ─── Types ────────────────────────────────────────────────────────────────────

interface IUserUpdateData {
  name?: string;
  phone?: string;
  image?: string;
}

interface ICustomerProfileUpdateData {
  gender?: string | null;
  dob?: string | null;
  addresses?: IAddress[];
}

interface IStaffProfileUpdateData {
  address?: string;
  designation?: string;
  department?: string;
  joining_date?: string;
}

interface AccountInfo {
  name: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  image: string | null;
  address?: string;
  designation?: string;
  department?: string;
  joining_date?: string;
  addresses?: IAddress[];
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AccountInfoPage() {
  const user = useAppSelector(selectUser) as IUser | null;
  const [mounted, setMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressFormData, setAddressFormData] = useState<Partial<IAddress>>({
    label: "",
    district: "",
    area: "",
    zip: "",
    isDefault: false,
  });
  const dispatch = useAppDispatch();

  const hasProfile = user?.profileId !== null && user?.profileId !== undefined;
  const isCustomer =
    user?.role === "customer" && user?.profileType === "Customer";
  const isStaff = user?.profileType === "Staff";
  const isSuperAdmin = user?.role === "super_admin";

  const [formData, setFormData] = useState<AccountInfo>({
    name: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",
    image: null,
    address: "",
    designation: "",
    department: "",
    joining_date: "",
    addresses: [],
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const loadMe = useCallback(async () => {
    await dispatch(getMe());
  }, [dispatch]);

  useEffect(() => {
    setMounted(true);
    loadMe();
  }, [loadMe]);

  useEffect(() => {
    if (user) {
      const baseData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        gender: (user as ICustomerUser).gender || "",
        dob: formatDateForInput((user as ICustomerUser).dob),
        image: user.image || null,
      };

      if (isStaff && hasProfile) {
        const staffUser = user as IStaffUser;
        setFormData({
          ...baseData,
          address: staffUser.address || "",
          designation: staffUser.designation || "",
          department: staffUser.department || "",
          joining_date: formatDateForInput(staffUser.joining_date),
        });
      } else if (isCustomer && hasProfile) {
        const customerUser = user as ICustomerUser;
        setFormData({
          ...baseData,
          dob: formatDateForInput(customerUser.dob),
          gender: customerUser.gender || "",
          addresses:
            customerUser.addresses?.map((addr) => ({
              ...addr,
              _id: addr._id || `existing-${Date.now()}-${Math.random()}`,
            })) || [],
        });
      } else {
        setFormData(baseData);
      }

      setImagePreview(user.image || null);
    }
  }, [user, isStaff, isCustomer, hasProfile]);

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error("Image size should be less than 10MB");
          return;
        }
        if (!file.type.startsWith("image/")) {
          toast.error("Please upload an image file");
          return;
        }
        setImageFile(file);
        const preview = URL.createObjectURL(file);
        setImagePreview(preview);
      }
    },
    [],
  );

  const handlePasswordChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setPasswordData((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleUpdateProfile = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);

      try {
        let uploadedImageUrl = null;

        if (imageFile && hasProfile) {
          try {
            const folder = isCustomer ? "rupbaan/customer" : "rupbaan/staff";
            const uploadResponse = await uploadImageToCloudinary(imageFile, {
              folder,
            });
            uploadedImageUrl = uploadResponse.secure_url;
          } catch (error) {
            console.error("Image upload failed:", error);
            toast.error("Failed to upload image");
            setLoading(false);
            return;
          }
        }

        const userUpdateData: IUserUpdateData = {
          name: formData.name,
          phone: formData.phone,
        };

        if (uploadedImageUrl) {
          userUpdateData.image = uploadedImageUrl;
        }

        let profileUpdateData:
          | ICustomerProfileUpdateData
          | IStaffProfileUpdateData = {};

        if (hasProfile) {
          if (isCustomer) {
            const customerData: ICustomerProfileUpdateData = {};
            if (formData.gender !== undefined && formData.gender !== "")
              customerData.gender = formData.gender;
            if (formData.dob !== undefined && formData.dob !== "")
              customerData.dob = formData.dob;
            if (formData.addresses !== undefined)
              customerData.addresses = formData.addresses;
            profileUpdateData = customerData;
          } else if (isStaff) {
            const staffData: IStaffProfileUpdateData = {};
            if (formData.address !== undefined)
              staffData.address = formData.address;
            if (formData.designation !== undefined)
              staffData.designation = formData.designation;
            if (formData.department !== undefined)
              staffData.department = formData.department;
            if (formData.joining_date !== undefined)
              staffData.joining_date = formData.joining_date;
            profileUpdateData = staffData;
          }
        }

        const requestBody = {
          userData: userUpdateData,
          profileData: profileUpdateData,
          role: user?.role,
          profileType: user?.profileType,
          profileId: user?.profileId,
        };

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/update-profile`,
          {
            method: "PUT",
            headers: privateHeader(),
            body: JSON.stringify(requestBody),
          },
        );

        const result = await response.json();

        if (result.success) {
          toast.success("Profile updated successfully!");
          setIsEditing(false);
          setImageFile(null);
          if (imagePreview && imagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
          }
          await dispatch(getMe());
        } else {
          toast.error(result.message || "Failed to update profile");
        }
      } finally {
        setLoading(false);
      }
    },
    [
      formData,
      imageFile,
      imagePreview,
      hasProfile,
      isCustomer,
      isStaff,
      user,
      dispatch,
    ],
  );

  const handleChangePassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("New passwords do not match");
        return;
      }
      if (passwordData.newPassword.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }

      setLoading(true);
      const res = await dispatch(
        updatePassword({
          newPassword: passwordData.newPassword,
          oldPassword: passwordData.currentPassword,
        }),
      );

      if (updatePassword.fulfilled.match(res)) {
        toast.success(res.payload.message);
        setIsChangingPassword(false);
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
      setLoading(false);
    },
    [passwordData, dispatch],
  );

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setImageFile(null);
    if (user?.image) {
      setImagePreview(user.image);
    } else {
      setImagePreview(null);
    }
  }, [user]);

  const handleCancelPassword = useCallback(() => {
    setIsChangingPassword(false);
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  }, []);

  const handleAddAddress = useCallback(() => {
    setIsAddingAddress(true);
    setEditingAddressId(null);
    setAddressFormData({
      label: "",
      district: "",
      area: "",
      zip: "",
      isDefault: false,
    });
  }, []);

  const handleEditAddress = useCallback((address: IAddress) => {
    setIsAddingAddress(true);
    setEditingAddressId(address._id || null);
    setAddressFormData({
      label: address.label,
      district: address.district,
      area: address.area,
      zip: address.zip || "",
      isDefault: address.isDefault || false,
    });
  }, []);

  const handleCancelAddressEdit = useCallback(() => {
    setIsAddingAddress(false);
    setEditingAddressId(null);
    setAddressFormData({
      label: "",
      district: "",
      area: "",
      zip: "",
      isDefault: false,
    });
  }, []);

  const handleAddressInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      setAddressFormData((prev) => ({
        ...prev,
        [name]:
          type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
      }));
    },
    [],
  );

  const handleSaveAddress = useCallback(async () => {
    if (
      !addressFormData.label ||
      !addressFormData.district ||
      !addressFormData.area
    ) {
      toast.error("Please fill in all required fields (label, district, area)");
      return;
    }

    setLoading(true);
    try {
      let updatedAddresses = [...(formData.addresses || [])];

      if (editingAddressId) {
        updatedAddresses = updatedAddresses.map((addr) =>
          addr._id === editingAddressId
            ? { ...addr, ...addressFormData, _id: editingAddressId }
            : addr,
        );
      } else {
        const newAddress = {
          ...addressFormData,
          _id: `temp-${Date.now()}`,
        } as IAddress;
        updatedAddresses.push(newAddress);
      }

      setFormData((prev) => ({ ...prev, addresses: updatedAddresses }));
      toast.success(
        editingAddressId
          ? "Address updated successfully!"
          : "Address added successfully!",
      );
      handleCancelAddressEdit();
    } catch {
      toast.error("Failed to save address");
    } finally {
      setLoading(false);
    }
  }, [
    addressFormData,
    editingAddressId,
    formData.addresses,
    handleCancelAddressEdit,
  ]);

  const handleDeleteAddress = useCallback(
    async (addressId: string) => {
      if (!confirm("Are you sure you want to delete this address?")) return;
      setLoading(true);
      try {
        const updatedAddresses = (formData.addresses || []).filter(
          (addr) => addr._id !== addressId,
        );
        setFormData((prev) => ({ ...prev, addresses: updatedAddresses }));
        toast.success("Address deleted successfully!");
      } catch {
        toast.error("Failed to delete address");
      } finally {
        setLoading(false);
      }
    },
    [formData.addresses],
  );

  const handleSetDefaultAddress = useCallback(
    async (addressId: string) => {
      setLoading(true);
      try {
        const updatedAddresses = (formData.addresses || []).map((addr) => ({
          ...addr,
          isDefault: addr._id === addressId,
        }));
        setFormData((prev) => ({ ...prev, addresses: updatedAddresses }));
        toast.success("Default address updated successfully!");
      } catch {
        toast.error("Failed to update default address");
      } finally {
        setLoading(false);
      }
    },
    [formData.addresses],
  );

  // ─── Skeleton (SSR guard) ────────────────────────────────────────────────────

  if (!mounted) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="h-8 w-64 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 w-96 bg-gray-200 rounded mt-2 animate-pulse"></div>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="text-center">
                <div className="w-32 h-32 mx-auto bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-6 w-32 mx-auto mt-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-48 mx-auto mt-2 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-10 w-full bg-gray-100 rounded-lg mt-1 animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Super Admin view ────────────────────────────────────────────────────────

  if (isSuperAdmin) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Account Information
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your personal information and account settings
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              Profile Information
            </h3>
            {isEditing && (
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
                <button
                  onClick={handleUpdateProfile}
                  disabled={loading}
                  className="flex items-center gap-2 px-3 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save Changes
                </button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <InfoField
              label="Full Name"
              value={formData.name}
              icon={User}
              name="name"
              isEditing={isEditing}
              onChange={handleInputChange}
              required
            />
            <InfoField
              label="Email Address"
              value={formData.email}
              icon={Mail}
              isEditing={false}
            />
            <InfoField
              label="Phone Number"
              value={formData.phone}
              icon={Phone}
              name="phone"
              type="tel"
              isEditing={isEditing}
              onChange={handleInputChange}
            />
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            {!isEditing && !isChangingPassword && (
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all text-sm font-medium"
                >
                  <Edit2 size={16} />
                  Edit Profile
                </button>
                <button
                  onClick={() => setIsChangingPassword(true)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium text-gray-700"
                >
                  <Lock size={16} />
                  Change Password
                </button>
              </div>
            )}
          </div>

          {isChangingPassword && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <PasswordForm
                passwordData={passwordData}
                loading={loading}
                onChange={handlePasswordChange}
                onSubmit={handleChangePassword}
                onCancel={handleCancelPassword}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Main view (customer / staff / no-profile) ───────────────────────────────

  return (
    <div className="max-w-6xl mx-auto pt-2">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">
          Account Information
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal information and account settings
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left sidebar — profile image + quick actions */}
        {hasProfile && (isCustomer || isStaff) && (
          <ProfileImageSection
            user={user}
            imagePreview={imagePreview}
            formName={formData.name}
            isEditing={isEditing}
            isChangingPassword={isChangingPassword}
            onImageChange={handleImageChange}
            onEditClick={() => setIsEditing(true)}
            onChangePasswordClick={() => setIsChangingPassword(true)}
          />
        )}

        {/* Right panel */}
        <div
          className={`${hasProfile && (isCustomer || isStaff) ? "lg:col-span-2" : "lg:col-span-3"}`}
        >
          <ProfileInfoSection
            formData={formData}
            isEditing={isEditing}
            isChangingPassword={isChangingPassword}
            loading={loading}
            hasProfile={hasProfile}
            isCustomer={isCustomer}
            isStaff={isStaff}
            isAddingAddress={isAddingAddress}
            editingAddressId={editingAddressId}
            addressFormData={addressFormData}
            onInputChange={handleInputChange}
            onAddressInputChange={handleAddressInputChange}
            onSaveProfile={handleUpdateProfile}
            onCancelEdit={handleCancelEdit}
            onEditClick={() => setIsEditing(true)}
            onChangePasswordClick={() => setIsChangingPassword(true)}
            onAddAddress={handleAddAddress}
            onEditAddress={handleEditAddress}
            onDeleteAddress={handleDeleteAddress}
            onSetDefaultAddress={handleSetDefaultAddress}
            onSaveAddress={handleSaveAddress}
            onCancelAddressEdit={handleCancelAddressEdit}
          />

          {/* Change Password panel */}
          {isChangingPassword && (
            <PasswordForm
              passwordData={passwordData}
              loading={loading}
              onChange={handlePasswordChange}
              onSubmit={handleChangePassword}
              onCancel={handleCancelPassword}
            />
          )}

          {/* Change password button for no-profile users */}
          {!hasProfile && !isChangingPassword && !isEditing && (
            <div className="mt-4">
              <button
                onClick={() => setIsChangingPassword(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium text-gray-700"
              >
                <Lock size={16} />
                Change Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
