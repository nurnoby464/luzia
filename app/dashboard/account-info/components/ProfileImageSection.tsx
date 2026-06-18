import Image from "next/image";
import { User, Camera, Edit2, Lock, CheckCircle } from "lucide-react";
import { ICustomerUser, IStaffUser, IUser } from "@/lib/redux/types/auth.types";

interface ProfileImageSectionProps {
  user: IUser | null;
  imagePreview: string | null;
  formName: string;
  isEditing: boolean;
  isChangingPassword: boolean;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEditClick: () => void;
  onChangePasswordClick: () => void;
}

export const ProfileImageSection = ({
  user,
  imagePreview,
  formName,
  isEditing,
  isChangingPassword,
  onImageChange,
  onEditClick,
  onChangePasswordClick,
}: ProfileImageSectionProps) => (
  <div className="lg:col-span-1">
    <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-6">
      <div className="text-center">
        <div className="relative inline-block">
          <div className="relative w-32 h-32 mx-auto">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt="Profile"
                fill
                 sizes="(max-width: 768px) 100vw, 50vw" 
                 loading="eager"
                className="rounded-full object-cover ring-4 ring-gray-100"
              />
            ) : (
              <div className="w-32 h-32 mx-auto bg-linear-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center ring-4 ring-gray-100">
                <User size={48} className="text-gray-400" />
              </div>
            )}
          </div>
          {isEditing && (
            <label className="absolute bottom-0 right-0 p-1.5 bg-black rounded-full cursor-pointer hover:bg-gray-800 transition-colors">
              <Camera size={16} className="text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={onImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>
        <h2 className="mt-4 text-lg font-medium text-gray-900">
          {formName || "Your Name"}
        </h2>
        <p className="text-sm text-gray-500">{user?.email}</p>
        <p className="text-xs text-gray-400 mt-1 capitalize">
          {user?.role?.replace("_", " ") || "Member"}
        </p>
        {/* {user?.profileType && (
          <p className="text-xs text-gray-400 mt-1">{user.profileType}</p>
        )} */}
        {/* {(user as ICustomerUser | IStaffUser)?.is_profile_complete && (
          <div className="mt-2 inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <CheckCircle size={12} />
            Profile Complete
          </div>
        )} */}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-gray-100 space-y-2">
        {!isEditing && !isChangingPassword && (
          <button
            onClick={onEditClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all text-sm font-medium"
          >
            <Edit2 size={16} />
            Edit Profile
          </button>
        )}
        {!isChangingPassword && !isEditing && (
          <button
            onClick={onChangePasswordClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium text-gray-700"
          >
            <Lock size={16} />
            Change Password
          </button>
        )}
      </div>
    </div>
  </div>
);