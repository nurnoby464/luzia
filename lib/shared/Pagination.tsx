"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

type PaginationAlign = "left" | "center" | "right";

interface PaginationProps {
  totalPages: number;
  page: number;
  setPage: (page: number) => void;
  align?: PaginationAlign;
  className?: string;
}

const alignmentMap: Record<PaginationAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

/**
 * Generates the visible page window of size 2 centered around the active page.
 * e.g. totalPages=4, page=1 → [1, 2]
 *      totalPages=4, page=2 → [2, 3]
 *      totalPages=4, page=3 → [3, 4]
 *      totalPages=4, page=4 → [3, 4]
 */
function getPageWindow(
  page: number,
  totalPages: number,
  windowSize = 2,
): number[] {
  let start = page;
  // If we're on the last page, shift window left so we always show 2 pages
  if (start + windowSize - 1 > totalPages) {
    start = totalPages - windowSize + 1;
  }
  start = Math.max(1, start);

  return Array.from(
    { length: Math.min(windowSize, totalPages) },
    (_, i) => start + i,
  );
}

export default function Pagination({
  totalPages,
  page,
  setPage,
  align = "right",
  className,
}: PaginationProps) {
  const isFirst = page === 1;
  const isLast = page === totalPages || totalPages === 0;
  const visiblePages = getPageWindow(page, totalPages);

  const handlePrev = () => {
    if (!isFirst) setPage(page - 1);
  };

  const handleNext = () => {
    if (!isLast) setPage(page + 1);
  };
  return (
    <div className={cn("flex w-full", alignmentMap[align], className)}>
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="inline-flex items-center gap-0.5"
        >
          {/* Prev Button */}
          <button
            onClick={handlePrev}
            disabled={isFirst}
            aria-label="Previous page"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium transition-all duration-150",
              isFirst
                ? "cursor-not-allowed text-slate-300 dark:text-slate-600"
                : "text-slate-500 bg-slate-800 hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
            )}
          >
            <ChevronLeft size={14} strokeWidth={2.5} />
          </button>

          {/* Page Numbers */}
          {visiblePages.map((p) => {
            const isActive = p === page;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                aria-label={`Page ${p}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold transition-all duration-150",
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                )}
              >
                {p}
              </button>
            );
          })}

          {/* Next Button */}
          <button
            onClick={handleNext}
            disabled={isLast}
            aria-label="Next page"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-md text-xs font-medium transition-all duration-150",
              isLast
                ? "cursor-not-allowed  text-slate-600 "
                : "text-slate-500 bg-slate-800 hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
            )}
          >
            <ChevronRight size={14} strokeWidth={2.5} />
          </button>
        </nav>
      )}
    </div>
  );
}
