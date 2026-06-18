import { GetThunkAPI } from "@reduxjs/toolkit";
import { isApiError } from "../services/api";
import { logout, refresh } from "../slices/authSlice";
import type { AppThunkConfig } from "../store";
import { SessionLimitError } from "../types/auth.types";
import { toast } from "@/lib/healper/toast";

// ── Types ────────────────────────────────────────────────────────

type ThunkAPI = GetThunkAPI<AppThunkConfig>;

// Session limit payload — thrown by parseError when requiresSessionCleanup

// Type guard for session limit
export const isSessionLimitError = (err: unknown): err is SessionLimitError =>
  typeof err === "object" &&
  err !== null &&
  "isSessionLimit" in err &&
  (err as SessionLimitError).isSessionLimit === true;

// ── Main handler ─────────────────────────────────────────────────

export const handleApiError = (
  err: unknown,
  thunkAPI: ThunkAPI,
  fallback = "Something went wrong",
): ReturnType<ThunkAPI["rejectWithValue"]> => {
  // ← return type matches rejectWithValue
  const { dispatch, rejectWithValue } = thunkAPI;

  if (isApiError(err)) {
    if (isSessionLimitError(err)) {
      return rejectWithValue(err);
    }
    if (err.status === 401) {
      localStorage.removeItem("rupbaan_accessToken")
      // localStorage.removeItem("rupbaan_user")
      dispatch(refresh());
      return rejectWithValue("Session expired. Refreshing...");
    }
    if (err.status === 403) {
      dispatch(logout());
      toast.error("You don't have permission to do that.");
      return rejectWithValue("You do not have permission.");
    }
    if (err.status === 404) {
      const msg = err.message ?? "Resource not found.";
      toast.error(msg);
      return rejectWithValue(err.message ?? "Resource not found.");
    }
    if (err.status === 422) {
      const msg = err.message ?? "Validation failed.";
      toast.error(msg);
      return rejectWithValue(msg);
    }
    if (err.status >= 500) {
      toast.error("Server error. Please try again later.");
      return rejectWithValue("Server error. Please try again later.");
    }
    toast.error(err.message ?? fallback);
    return rejectWithValue(err.message ?? fallback);
  }

  if (err instanceof Error) {
    toast.error(err.message);
    return rejectWithValue(err.message);
  }
  toast.error(fallback);
  return rejectWithValue(fallback);
};
