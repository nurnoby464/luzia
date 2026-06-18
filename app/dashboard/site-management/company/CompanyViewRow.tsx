import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  label: string;
  value?: string | null;
  mono?: boolean;
}

export default function CompanyViewRow({ icon, label, value, mono }: Props) {
  if (!value) return null;

  return (
    <div className="flex items-center gap-3 py-3">
      <span className="text-gray-400 flex-shrink-0">{icon}</span>
      <span className="text-sm text-gray-400 w-24 flex-shrink-0">{label}</span>
      <span
        className={`text-sm text-gray-800 flex-1 truncate ${
          mono ? "font-mono text-xs bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-md" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}