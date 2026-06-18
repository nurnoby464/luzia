import { IAddress } from "@/lib/redux/types/auth.types";

interface AddressFormProps {
  addressData: Partial<IAddress>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
  isEditing: boolean;
}

export const AddressForm = ({
  addressData,
  onChange,
  onSave,
  onCancel,
  isSaving,
  isEditing,
}: AddressFormProps) => (
  <div className="border border-gray-200 rounded-lg p-4 bg-white">
    <h4 className="text-sm font-medium text-gray-900 mb-3">
      {isEditing ? "Edit Address" : "Add New Address"}
    </h4>
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium text-gray-700 mb-1 block">
          Label <span className="text-red-500">*</span>
        </label>
        <select
          name="label"
          value={addressData.label || ""}
          onChange={onChange}
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-sm"
          required
        >
          <option value="">Select label</option>
          <option value="home">Home</option>
          <option value="office">Office</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-700 mb-1 block">
          District <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="district"
          value={addressData.district || ""}
          onChange={onChange}
          placeholder="Enter district"
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-sm"
          required
        />
      </div>

      <div>
        <label className="text-xs font-medium text-gray-700 mb-1 block">
          Area <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="area"
          value={addressData.area || ""}
          onChange={onChange}
          placeholder="Enter area/sector"
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-sm"
          required
        />
      </div>

      <div>
        <label className="text-xs font-medium text-gray-700 mb-1 block">
          ZIP Code
        </label>
        <input
          type="text"
          name="zip"
          value={addressData.zip || ""}
          onChange={onChange}
          placeholder="Enter ZIP code"
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-sm"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="isDefault"
          id="isDefault"
          checked={addressData.isDefault || false}
          onChange={onChange}
          className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
        />
        <label htmlFor="isDefault" className="text-sm text-gray-700">
          Set as default address
        </label>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 cursor-pointer bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-all text-sm disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Address"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 border cursor-pointer text-black border-gray-200 py-2 rounded-lg hover:bg-gray-50 transition-all text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
);