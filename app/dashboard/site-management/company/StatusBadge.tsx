type Status = "active" | "inactive" | "suspended";

const config: Record<Status, { label: string; classes: string; dot: string }> = {
  active: {
    label: "Active",
    classes: "bg-green-50 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  inactive: {
    label: "Inactive",
    classes: "bg-yellow-50 text-yellow-700 border-yellow-200",
    dot: "bg-yellow-500",
  },
  suspended: {
    label: "Suspended",
    classes: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
};

export default function StatusBadge({ status }: { status: Status }) {
  const { label, classes, dot } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${classes}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}