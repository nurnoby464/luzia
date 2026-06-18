import { X } from "lucide-react";

interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface PasswordFormProps {
  passwordData: PasswordData;
  loading: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export const PasswordForm = ({
  passwordData,
  loading,
  onChange,
  onSubmit,
  onCancel,
}: PasswordFormProps) => (
  <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-6">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-medium text-gray-900">Change Password</h3>
      <button
        onClick={onCancel}
        className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <X size={18} />
      </button>
    </div>

    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Current Password
        </label>
        <input
          type="password"
          name="currentPassword"
          value={passwordData.currentPassword}
          onChange={onChange}
          required
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
          placeholder="Enter current password"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          New Password
        </label>
        <input
          type="password"
          name="newPassword"
          value={passwordData.newPassword}
          onChange={onChange}
          required
          className="w-full px-3 py-2 text-black border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
          placeholder="Enter new password"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Confirm New Password
        </label>
        <input
          type="password"
          name="confirmPassword"
          value={passwordData.confirmPassword}
          onChange={onChange}
          required
          className="w-full px-3 py-2 border text-black border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
          placeholder="Confirm new password"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition-all disabled:opacity-50"
        >
          {loading ? "Changing..." : "Update Password"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border text-black border-gray-200 py-2 rounded-lg hover:bg-gray-50 transition-all"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
);