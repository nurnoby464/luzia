// lib/toast.ts
//
// Production-grade toast utility built on react-hot-toast.
// Single import for all toast needs across the app.
//
// Usage:
//   import { toast } from "@/lib/toast"
//
//   toast.success("Purchase created!")
//   toast.error("Something went wrong")
//   toast.promise(dispatch(createPurchase(payload)), {
//     loading: "Creating purchase...",
//     success: "Purchase created!",
//     error:   (err) => err ?? "Failed to create purchase",
//   })

import {
  toast as hotToast,
  type ToastOptions,
  type DefaultToastOptions,
} from "react-hot-toast"

// ── Base options applied to every toast ─────────────────────────
const baseOptions: ToastOptions = {
  duration: 4000,
  position: "top-right",
  style: {
    borderRadius: "10px",
    fontSize:     "13px",
    fontWeight:   "500",
    padding:      "12px 16px",
    maxWidth:     "380px",
    boxShadow:    "0 4px 24px rgba(0,0,0,0.10)",
  },
}

// ── Typed toast API ──────────────────────────────────────────────
export const toast = {

  // ── success ────────────────────────────────────────────────────
  success: (message: string, options?: ToastOptions) =>
    hotToast.success(message, {
      ...baseOptions,
      ...options,
      style: {
        ...baseOptions.style,
        background: "#f0fdf4",
        color:      "#166534",
        border:     "1px solid #bbf7d0",
        ...options?.style,
      },
      iconTheme: {
        primary:    "#16a34a",
        secondary:  "#f0fdf4",
      },
    }),

  // ── error ──────────────────────────────────────────────────────
  error: (message: string, options?: ToastOptions) =>
    hotToast.error(message, {
      ...baseOptions,
      duration: 5000,   // errors stay a bit longer
      ...options,
      style: {
        ...baseOptions.style,
        background: "#fef2f2",
        color:      "#991b1b",
        border:     "1px solid #fecaca",
        ...options?.style,
      },
      iconTheme: {
        primary:    "#dc2626",
        secondary:  "#fef2f2",
      },
    }),

  // ── loading ────────────────────────────────────────────────────
  loading: (message: string, options?: ToastOptions) =>
    hotToast.loading(message, {
      ...baseOptions,
      duration: Infinity,   // stays until dismissed manually
      ...options,
      style: {
        ...baseOptions.style,
        background: "#f8fafc",
        color:      "#334155",
        border:     "1px solid #e2e8f0",
        ...options?.style,
      },
    }),

  // ── info ───────────────────────────────────────────────────────
  info: (message: string, options?: ToastOptions) =>
    hotToast(message, {
      ...baseOptions,
      ...options,
      icon: "ℹ️",
      style: {
        ...baseOptions.style,
        background: "#eff6ff",
        color:      "#1e40af",
        border:     "1px solid #bfdbfe",
        ...options?.style,
      },
    }),

  // ── warning ────────────────────────────────────────────────────
  warning: (message: string, options?: ToastOptions) =>
    hotToast(message, {
      ...baseOptions,
      ...options,
      icon: "⚠️",
      style: {
        ...baseOptions.style,
        background: "#fffbeb",
        color:      "#92400e",
        border:     "1px solid #fde68a",
        ...options?.style,
      },
    }),

  // ── promise ────────────────────────────────────────────────────
  // Automatically shows loading → success/error based on promise result
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string
      success: string | ((data: T) => string)
      error:   string | ((err: unknown) => string)
    },
    options?: DefaultToastOptions,
  ) =>
    hotToast.promise(promise, messages, {
      ...options,
      loading: {
        style: {
          ...baseOptions.style,
          background: "#f8fafc",
          color:      "#334155",
          border:     "1px solid #e2e8f0",
        },
        ...options?.loading,
      },
      success: {
        duration: 4000,
        style: {
          ...baseOptions.style,
          background: "#f0fdf4",
          color:      "#166534",
          border:     "1px solid #bbf7d0",
        },
        iconTheme: { primary: "#16a34a", secondary: "#f0fdf4" },
        ...options?.success,
      },
      error: {
        duration: 5000,
        style: {
          ...baseOptions.style,
          background: "#fef2f2",
          color:      "#991b1b",
          border:     "1px solid #fecaca",
        },
        iconTheme: { primary: "#dc2626", secondary: "#fef2f2" },
        ...options?.error,
      },
    }),

  // ── dismiss ────────────────────────────────────────────────────
  dismiss: (id?: string) => hotToast.dismiss(id),

  // ── redux helper ───────────────────────────────────────────────
  // Use this after dispatching a thunk to show success/error automatically
  // Example:
  //   const result = await dispatch(createPurchase(payload))
  //   toast.fromThunk(result, "Purchase created!", "Failed to create purchase")
  fromThunk: (
    result:         { meta: { requestStatus: string }; payload?: unknown },
    successMessage: string,
    errorMessage?:  string,
  ) => {
    if (result.meta.requestStatus === "fulfilled") {
      toast.success(successMessage)
    } else {
      const errMsg =
        typeof result.payload === "string"
          ? result.payload
          : errorMessage ?? "Something went wrong"
      toast.error(errMsg)
    }
  },
}