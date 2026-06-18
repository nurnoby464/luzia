// SaveButton.tsx
// A save / submit button with a built-in loading spinner.
// Covers: edit modal save, create form submit, delete confirm.
//
// Prevents double-submit, shows spinner during async work,
// shows success check or error state automatically.

"use client";

import React, { useState, useCallback } from "react";
function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Types ────────────────────────────────────────────────────────────────────

type ButtonVariant = "primary" | "danger" | "ghost";
type ButtonState = "idle" | "loading" | "success" | "error";

interface SaveButtonProps {
  /** The async function to run on click */
  onSave: () => Promise<void>;
  label?: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
  /** ms to show success/error state before resetting (default 1500) */
  resetDelay?: number;
}

// ─── Variant styles ───────────────────────────────────────────────────────────

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[#275348] text-white hover:bg-[#307765] disabled:bg-[#275348]/50",
  danger:
    "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
  ghost:
    "bg-transparent border border-[#E0E5F2] text-[#A3AED0] hover:border-[#A3AED0] hover:text-[#1B2559]",
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const SpinIcon = () => (
  <svg
    className="w-4 h-4 animate-spin"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12" cy="12" r="10"
      stroke="currentColor" strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────

export const SaveButton: React.FC<SaveButtonProps> = ({
  onSave,
  label = "Save changes",
  loadingLabel = "Saving…",
  successLabel = "Saved!",
  errorLabel = "Failed",
  variant = "primary",
  disabled = false,
  className,
  resetDelay = 1500,
}) => {
  const [btnState, setBtnState] = useState<ButtonState>("idle");

  const handleClick = useCallback(async () => {
    if (btnState !== "idle") return;

    setBtnState("loading");
    try {
      await onSave();
      setBtnState("success");
    } catch {
      setBtnState("error");
    } finally {
      setTimeout(() => setBtnState("idle"), resetDelay);
    }
  }, [btnState, onSave, resetDelay]);

  const isDisabled = disabled || btnState === "loading";

  const content: Record<ButtonState, React.ReactNode> = {
    idle: label,
    loading: (
      <span className="flex items-center justify-center gap-2">
        <SpinIcon /> {loadingLabel}
      </span>
    ),
    success: (
      <span className="flex items-center justify-center gap-2">
        <CheckIcon /> {successLabel}
      </span>
    ),
    error: (
      <span className="flex items-center justify-center gap-2">
        <XIcon /> {errorLabel}
      </span>
    ),
  };

  const stateOverride =
    btnState === "success"
      ? "bg-emerald-600 text-white"
      : btnState === "error"
      ? "bg-red-600 text-white"
      : "";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      className={cn(
        "flex-1 py-3 sm:py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer",
        variants[variant],
        stateOverride,
        isDisabled && "cursor-not-allowed",
        className,
      )}
    >
      {content[btnState]}
    </button>
  );
};

// ─── Usage ────────────────────────────────────────────────────────────────────
//
// In your edit modal footer (replaces the raw <button> you have now):
//
//   import { SaveButton } from "@/components/ui/SaveButton";
//
//   <div className="px-5 sm:px-6 py-4 bg-[#F4F7FE] flex gap-3">
//     <button onClick={() => setEditProduct(null)} className="...">
//       Cancel
//     </button>
//
//     <SaveButton
//       onSave={async () => {
//         const parsed = parseInt(newSellingPrice, 10);
//         if (isNaN(parsed)) throw new Error("Invalid price");
//         await api.patch(`/products/${editProduct._id}`, {
//           selling_price: parsed,
//         });
//         dispatch(updatePriceLocally({ id: editProduct._id, price: parsed }));
//         setEditProduct(null);
//       }}
//     />
//   </div>
//
// For a delete confirm button:
//   <SaveButton
//     label="Delete vendor"
//     loadingLabel="Deleting…"
//     successLabel="Deleted"
//     variant="danger"
//     onSave={handleDelete}
//   />