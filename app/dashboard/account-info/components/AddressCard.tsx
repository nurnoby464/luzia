import { Home, Star, Edit2, X } from "lucide-react";
import { IAddress } from "@/lib/redux/types/auth.types";

interface AddressCardProps {
  address: IAddress;
  isEditing: boolean;
  onEdit?: (address: IAddress) => void;
  onDelete?: (addressId: string) => void;
  onSetDefault?: (addressId: string) => void;
  isDefaultUpdating?: boolean;
}

export const AddressCard = ({
  address,
  isEditing,
  onEdit,
  onDelete,
  onSetDefault,
  isDefaultUpdating = false,
}: AddressCardProps) => (
  <div className="border border-gray-100 rounded-lg p-4 bg-gray-50 hover:shadow-sm transition-shadow">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Home size={14} className="text-gray-400" />
          <h4 className="text-sm font-medium text-gray-900 capitalize">
            {address.label}
          </h4>
          {address.isDefault && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
              Default
            </span>
          )}
        </div>
        <p className="text-xs text-gray-600">
          {address.area}, {address.district}
        </p>
        {address.zip && (
          <p className="text-xs text-gray-500">ZIP: {address.zip}</p>
        )}
      </div>

      {isEditing && (
        <div className="flex gap-1 ml-2">
          {!address.isDefault && onSetDefault && (
            <button
              onClick={() => onSetDefault(address._id!)}
              disabled={isDefaultUpdating}
              className="p-1 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
              title="Set as default"
            >
              <Star size={14} />
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(address)}
              className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
              title="Edit address"
            >
              <Edit2 size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(address._id!)}
              className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              title="Delete address"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  </div>
);