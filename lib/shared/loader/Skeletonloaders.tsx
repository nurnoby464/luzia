// SkeletonLoaders.tsx
// Drop-in skeleton components for table rows and card lists.
// Usage: swap in when `loading === true` before real data arrives.

import React from "react";

// ─── Shimmer base ────────────────────────────────────────────────────────────
// Add this to your globals.css once:
//
//  @keyframes shimmer {
//    0%   { background-position: -600px 0; }
//    100% { background-position:  600px 0; }
//  }
//  .shimmer {
//    background: linear-gradient(90deg,
//      #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
//    background-size: 600px 100%;
//    animation: shimmer 1.4s ease-in-out infinite;
//    border-radius: 4px;
//  }
//
// Tailwind dark-mode variant — add this to tailwind.config.ts:
//   darkMode: 'class'
// Then use "dark:bg-[#2a2a2a]" overrides as shown below.

// ─── Table skeleton ──────────────────────────────────────────────────────────
// Mirrors the column layout of your product / service / vendor tables.
// `cols` lets you control how many value columns appear after the name.

interface TableSkeletonProps {
  rows?: number;
  cols?: number; // number of data columns after the name (default 5)
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  cols = 5,
}) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="px-6 py-3 bg-[#F4F7FE] grid gap-4"
        style={{ gridTemplateColumns: `2fr ${Array(cols).fill("1fr").join(" ")} 80px` }}>
        {["Name / ID", ...Array(cols).fill(""), ""].map((_, i) => (
          <div key={i} className="h-3 shimmer rounded bg-gray-200" />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="px-6 py-4 border-b border-[#F4F7FE] grid gap-4 items-center"
          style={{ gridTemplateColumns: `2fr ${Array(cols).fill("1fr").join(" ")} 80px` }}
        >
          {/* Name + subtitle */}
          <div className="space-y-1.5">
            <div className="h-3.5 shimmer rounded w-3/4" />
            <div className="h-2.5 shimmer rounded w-1/2" />
          </div>

          {/* Value cells */}
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="h-3 shimmer rounded w-4/5" />
          ))}

          {/* Action button */}
          <div className="h-7 shimmer rounded-lg w-16" />
        </div>
      ))}
    </div>
  );
};

// ─── Card list skeleton ───────────────────────────────────────────────────────
// Matches the mobile card layout in your product page.
// Each card shows name, 3 meta chips, and 2 price boxes.

interface CardSkeletonProps {
  cards?: number;
}

export const CardSkeleton: React.FC<CardSkeletonProps> = ({ cards = 4 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: cards }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-[#F4F7FE] p-4 space-y-3"
        >
          {/* Top row: name + edit button */}
          <div className="flex justify-between items-start gap-2">
            <div className="h-4 shimmer rounded w-1/2" />
            <div className="h-7 w-16 shimmer rounded-lg shrink-0" />
          </div>

          {/* Meta chips row */}
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="space-y-1">
                <div className="h-2.5 shimmer rounded w-1/2" />
                <div className="h-3.5 shimmer rounded w-4/5" />
              </div>
            ))}
          </div>

          {/* Price boxes */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#F4F7FE] rounded-xl px-3 py-2 space-y-1.5">
              <div className="h-2.5 shimmer rounded w-1/2" />
              <div className="h-4 shimmer rounded w-3/4" />
            </div>
            <div className="bg-[#F4F7FE] rounded-xl px-3 py-2 space-y-1.5">
              <div className="h-2.5 shimmer rounded w-1/2" />
              <div className="h-4 shimmer rounded w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Stat card skeleton ────────────────────────────────────────────────────────
// For the 4-up summary cards at the top of your pages.

interface StatSkeletonProps {
  count?: number;
}

export const StatSkeleton: React.FC<StatSkeletonProps> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-4 border border-[#F4F7FE]">
          <div className="flex justify-between items-center">
            <div className="h-8 w-10 shimmer rounded" />
            <div className="w-10 h-10 shimmer rounded-xl" />
          </div>
          <div className="h-3 shimmer rounded w-2/3 mt-3" />
        </div>
      ))}
    </div>
  );
};