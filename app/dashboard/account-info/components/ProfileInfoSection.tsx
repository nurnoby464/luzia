import {
  User,
  Mail,
  Phone,
  Calendar,
  Users,
  MapPin,
  Briefcase,
  Building,
  Calendar as CalendarIcon,
  Home,
  Star,
  Save,
  X,
  Edit2,
  Lock,
} from "lucide-react";
import { IAddress } from "@/lib/redux/types/auth.types";
import { InfoField } from "./InfoField";
import { AddressCard } from "./AddressCard";
import { AddressForm } from "./AddressForm";
import { formatDateForDisplay } from "@/lib/healper/helper";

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

interface ProfileInfoSectionProps {
  formData: AccountInfo;
  isEditing: boolean;
  isChangingPassword: boolean;
  loading: boolean;
  hasProfile: boolean;
  isCustomer: boolean;
  isStaff: boolean;
  isAddingAddress: boolean;
  editingAddressId: string | null;
  addressFormData: Partial<IAddress>;
  onInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  onAddressInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  onSaveProfile: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEditClick: () => void;
  onChangePasswordClick: () => void;
  onAddAddress: () => void;
  onEditAddress: (address: IAddress) => void;
  onDeleteAddress: (addressId: string) => void;
  onSetDefaultAddress: (addressId: string) => void;
  onSaveAddress: () => void;
  onCancelAddressEdit: () => void;
}

export const ProfileInfoSection = ({
  formData,
  isEditing,
  isChangingPassword,
  loading,
  hasProfile,
  isCustomer,
  isStaff,
  isAddingAddress,
  editingAddressId,
  addressFormData,
  onInputChange,
  onAddressInputChange,
  onSaveProfile,
  onCancelEdit,
  onEditClick,
  onChangePasswordClick,
  onAddAddress,
  onEditAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onSaveAddress,
  onCancelAddressEdit,
}: ProfileInfoSectionProps) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-6">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-medium text-gray-900">Profile Information</h3>
      {isEditing && (
        <div className="flex gap-2">
          <button
            onClick={onCancelEdit}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
          <button
            onClick={onSaveProfile}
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
      {/* Basic fields — always shown */}
      <InfoField
        label="Full Name"
        value={formData.name}
        icon={User}
        name="name"
        isEditing={isEditing}
        onChange={onInputChange}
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
        onChange={onInputChange}
      />

      {/* Customer-specific fields */}
      {isCustomer && hasProfile && (
        <>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Gender
            </label>
            {isEditing ? (
              <select
                name="gender"
                value={formData.gender}
                onChange={onInputChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-gray-900"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            ) : (
              <div className="flex items-center gap-2 text-gray-900">
                <Users size={16} className="text-gray-400" />
                <span className="text-sm capitalize">
                  {formData.gender || (
                    <span className="text-gray-400 italic">Not specified</span>
                  )}
                </span>
              </div>
            )}
          </div>

          <InfoField
            label="Date of Birth"
            value={formData.dob}
            icon={Calendar}
            name="dob"
            type="date"
            isEditing={isEditing}
            onChange={onInputChange}
            displayFormatter={formatDateForDisplay}
          />

          {/* Addresses — shown when there are addresses or currently adding */}
          {formData.addresses &&
            (formData.addresses.length > 0 || isAddingAddress) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Addresses
                  </label>
                  {isEditing && !isAddingAddress && (
                    <button
                      onClick={onAddAddress}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      + Add Address
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  {isAddingAddress && isEditing && (
                    <AddressForm
                      addressData={addressFormData}
                      onChange={onAddressInputChange}
                      onSave={onSaveAddress}
                      onCancel={onCancelAddressEdit}
                      isSaving={loading}
                      isEditing={!!editingAddressId}
                    />
                  )}
                  {formData.addresses.map((address, index) => (
                    <AddressCard
                      key={address._id || index}
                      address={address}
                      isEditing={isEditing}
                      onEdit={onEditAddress}
                      onDelete={onDeleteAddress}
                      onSetDefault={onSetDefaultAddress}
                      isDefaultUpdating={loading}
                    />
                  ))}
                </div>
              </div>
            )}

          {/* Empty address state */}
          {isEditing &&
            formData.addresses?.length === 0 &&
            !isAddingAddress && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Addresses
                  </label>
                  <button
                    onClick={onAddAddress}
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    + Add Address
                  </button>
                </div>
                <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-100">
                  <Home size={32} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No addresses added yet</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {`Click "Add Address" to add your first address`}
                  </p>
                </div>
              </div>
            )}
        </>
      )}

      {/* Staff-specific fields */}
      {isStaff && hasProfile && (
        <>
          <InfoField
            label="Address"
            value={formData.address || ""}
            icon={MapPin}
            name="address"
            isEditing={isEditing}
            onChange={onInputChange}
          />
          <InfoField
            label="Designation"
            value={formData.designation || ""}
            icon={Briefcase}
            name="designation"
            isEditing={isEditing}
            onChange={onInputChange}
          />
          <InfoField
            label="Department"
            value={formData.department || ""}
            icon={Building}
            name="department"
            isEditing={isEditing}
            onChange={onInputChange}
          />
          <InfoField
            label="Joining Date"
            value={formData.joining_date || ""}
            icon={CalendarIcon}
            name="joining_date"
            type="date"
            isEditing={isEditing}
            onChange={onInputChange}
            displayFormatter={formatDateForDisplay}
          />
        </>
      )}

      {/* No profile warning */}
      {!hasProfile && (
        <>
          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
            <div className="flex items-start gap-3">
              <div className="shrink-0">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Star size={16} className="text-amber-600" />
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-amber-900">
                  Limited Profile Access
                </h4>
                <p className="text-xs text-amber-700 mt-1">
                  Password updates are always available. To unlock full profile management (name, phone number, address) simply complete your first purchase to activate customer benefits.
                </p>
              </div>
            </div>
          </div>

          {/* {!isEditing && !isChangingPassword && (
            <div className="mt-4">
              <button
                onClick={onEditClick}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all text-sm font-medium"
              >
                <Edit2 size={16} />
                Edit Basic Information
              </button>
            </div>
          )} */}
        </>
      )}
    </div>
  </div>
);