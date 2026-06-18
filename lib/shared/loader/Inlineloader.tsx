// InlineLoader.tsx
// Lightweight spinner + opacity fade for filter/pagination refetches.
// Does NOT replace the whole table — keeps layout stable.

import React from "react";
function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
// Size variants: sm (12px) · md (16px) · lg (24px)
// Color: inherits from parent text color by default.

type SpinnerSize = "sm" | "md" | "lg";

const sizeMap: Record<SpinnerSize, string> = {
  sm: "w-3 h-3 border",
  md: "w-4 h-4 border-2",
  lg: "w-6 h-6 border-2",
};

interface SpinnerProps {
  size?: SpinnerSize;
  color?: string; // tailwind border-color class, e.g. "border-[#4318FF]"
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = "md",
  color = "border-[#4318FF]",
  className,
}) => (
  <span
    className={cn(
      "inline-block rounded-full border-transparent animate-spin",
      // top border = colored, rest transparent
      sizeMap[size],
      color,
      "border-t-current",
      className,
    )}
    style={{ borderTopColor: "currentColor" }}
    role="status"
    aria-label="Loading"
  />
);

// ─── FetchingOverlay ──────────────────────────────────────────────────────────
// Wrap your table/card-list container with this.
// While `loading` is true, fades content to 40% and shows a top spinner row.
//
// Usage:
//   <FetchingOverlay loading={isFetching}>
//     <YourTableOrCardList />
//   </FetchingOverlay>

interface FetchingOverlayProps {
  loading: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FetchingOverlay: React.FC<FetchingOverlayProps> = ({
  loading,
  children,
  className,
}) => (
  <div className={cn("relative", className)}>
    {loading && (
      <div className="absolute inset-x-0 top-0 z-10 flex justify-center pt-3 pointer-events-none">
        <Spinner size="lg" />
      </div>
    )}
    <div
      className="transition-opacity duration-200"
      style={{ opacity: loading ? 0.4 : 1 }}
    >
      {children}
    </div>
  </div>
);

// ─── CardHeaderWithSpinner ────────────────────────────────────────────────────
// Replaces your manual card header when you want an inline spinner next to
// the title during refetch (filter click, page change).
//
// Usage:
//   <CardHeaderWithSpinner
//     title="Products"
//     count={products.length}
//     loading={isFetching}
//   />

interface CardHeaderWithSpinnerProps {
  title: string;
  count?: number;
  loading?: boolean;
  suffix?: React.ReactNode; // e.g. search badge
}

export const CardHeaderWithSpinner: React.FC<CardHeaderWithSpinnerProps> = ({
  title,
  count,
  loading,
  suffix,
}) => (
  <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#F4F7FE] flex items-center gap-2">
    <h2 className="font-semibold text-[#1B2559] text-sm sm:text-base">{title}</h2>
    {loading && <Spinner size="sm" color="border-[#4318FF]" />}
    {count !== undefined && !loading && (
      <span className="text-xs font-normal text-[#A3AED0]">({count} items)</span>
    )}
    {suffix && <div className="ml-auto">{suffix}</div>}
  </div>
);

// ─── How to wire into your existing page ─────────────────────────────────────
//
//  const [isFetching, setIsFetching] = useState(false);
//
//  const handleFilterChange = async (filter: FilterType) => {
//    setActiveFilter(filter);
//    setIsFetching(true);
//    await dispatch(getAllProductVariant({ stock: filter }));
//    setIsFetching(false);
//  };
//
//  const handlePageChange = async (newPage: number) => {
//    setPage(newPage);
//    setIsFetching(true);
//    await dispatch(getAllProductVariant({ page: newPage }));
//    setIsFetching(false);
//  };
//
//  return (
//    <div>
//      <CardHeaderWithSpinner title="Products" count={products.length} loading={isFetching} />
//      <FetchingOverlay loading={isFetching}>
//        <YourTable />
//      </FetchingOverlay>
//    </div>
//  );