import { LucideIcon } from "lucide-react";

interface InfoFieldProps {
  label: string;
  value: string;
  icon: LucideIcon;
  name?: string;
  type?: string;
  isEditing: boolean;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  required?: boolean;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  displayFormatter?: (value: string) => string;
}

export const InfoField = ({
  label,
  value,
  icon: Icon,
  name,
  type = "text",
  isEditing,
  onChange,
  required = false,
  disabled = false,
  options = [],
  displayFormatter,
}: InfoFieldProps) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {isEditing && name && onChange ? (
      type === "select" && options.length > 0 ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all text-gray-900 disabled:bg-gray-50 disabled:text-gray-500"
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      )
    ) : (
      <div className="flex items-center gap-2 text-gray-900">
        <Icon size={16} className="text-gray-400 shrink-0" />
        <span className="text-sm break-all">
          {value ? (
            displayFormatter ? (
              displayFormatter(value)
            ) : (
              value
            )
          ) : (
            <span className="text-gray-400 italic">Not provided</span>
          )}
        </span>
      </div>
    )}
  </div>
);