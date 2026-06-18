// useOptimistic.ts
// Generic optimistic update hook.
// Updates local state immediately, fires the API, rolls back on failure.
//
// Works for: product selling price, vendor contact, service cost, purchase qty.

import { useState, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Status = "idle" | "pending" | "success" | "error";

interface OptimisticState<T> {
  data: T;
  status: Status;
  error: string | null;
}

interface UseOptimisticReturn<T> {
  optimisticData: T;
  status: Status;
  error: string | null;
  update: (
    newValue: T,
    apiFn: () => Promise<void>,
    options?: { onSuccess?: () => void; onError?: (err: string) => void },
  ) => Promise<void>;
  reset: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useOptimistic<T>(initialValue: T): UseOptimisticReturn<T> {
  const [state, setState] = useState<OptimisticState<T>>({
    data: initialValue,
    status: "idle",
    error: null,
  });

  const update = useCallback(
    async (
      newValue: T,
      apiFn: () => Promise<void>,
      options?: { onSuccess?: () => void; onError?: (err: string) => void },
    ) => {
      const previous = state.data;

      // 1. Apply immediately
      setState({ data: newValue, status: "pending", error: null });

      try {
        await apiFn();
        setState({ data: newValue, status: "success", error: null });
        options?.onSuccess?.();

        // Reset status badge after 1.5s
        setTimeout(() => setState((s) => ({ ...s, status: "idle" })), 1500);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Something went wrong";

        // 3. Roll back
        setState({ data: previous, status: "error", error: msg });
        options?.onError?.(msg);

        setTimeout(() => setState((s) => ({ ...s, status: "idle", error: null })), 2000);
      }
    },
    [state.data],
  );

  const reset = useCallback(() => {
    setState((s) => ({ ...s, status: "idle", error: null }));
  }, []);

  return {
    optimisticData: state.data,
    status: state.status,
    error: state.error,
    update,
    reset,
  };
}

// ─── OptimisticPrice ──────────────────────────────────────────────────────────
// Ready-to-use component that wraps a price value with optimistic visual states.
//
// Usage in your table row:
//   <OptimisticPrice
//     value={product.selling_price}
//     status={optimistic.status}
//     format={(v) => `Rp ${v.toLocaleString("id-ID")}`}
//   />

import React from "react";

type OptimisticStatus = "idle" | "pending" | "success" | "error";

interface OptimisticPriceProps {
  value: number;
  status: OptimisticStatus;
  format?: (v: number) => string;
  className?: string;
}

export const OptimisticPrice: React.FC<OptimisticPriceProps> = ({
  value,
  status,
  format = (v) => v.toString(),
  className,
}) => {
  const colorMap: Record<OptimisticStatus, string> = {
    idle: "text-[#1B2559]",
    pending: "text-[#4318FF] opacity-60",
    success: "text-emerald-600",
    error: "text-red-500 line-through",
  };

  return (
    <span
      className={`font-semibold transition-all duration-300 ${colorMap[status]} ${className ?? ""}`}
    >
      {format(value)}
    </span>
  );
};

// ─── Full usage example ───────────────────────────────────────────────────────
//
// In your product table row:
//
//   const priceState = useOptimistic(product.selling_price);
//
//   const handleSave = async (newPrice: number) => {
//     setEditProduct(null); // close modal immediately
//
//     await priceState.update(
//       newPrice,
//       () => api.patch(`/products/${product._id}`, { selling_price: newPrice }),
//       {
//         onSuccess: () => toast.success("Price saved"),
//         onError: (err) => toast.error(`Failed: ${err}`),
//       },
//     );
//   };
//
//   <OptimisticPrice
//     value={priceState.optimisticData}
//     status={priceState.status}
//     format={(v) => `Rp ${v.toLocaleString("id-ID")}`}
//   />