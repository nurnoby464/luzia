import { GetThunkAPI } from "@reduxjs/toolkit";
import { AppThunkConfig } from "../redux/store";
import { parseError, privateHeader } from "../redux/services/api";
import { refresh, resetAuth } from "../redux/slices/authSlice";

let isRefreshing = false;
let refreshPromise: Promise<{ data: { accessToken: string } }> | null = null;
export type ThunkAPI = GetThunkAPI<AppThunkConfig>;

export const fetchWithAuth = async <T>(
  url: string,
  options: RequestInit = {},
  thunkAPI: ThunkAPI,
): Promise<T> => {
  const makeRequest = async (token?: string) => {
    return await fetch(url, {
      ...options,
      headers: {
        ...privateHeader(token),
        ...(options.headers ?? {}),
      },
      credentials: "include",
    });
  };
  // first attempt
  let res = await makeRequest();
  if (res.status !== 401) {
    if (!res.ok) await parseError(res);
    return res.json() as Promise<T>;
  }
  if (!isRefreshing) {
    isRefreshing = true;
    refreshPromise = thunkAPI.dispatch(refresh()).unwrap() as Promise<{
      data: { accessToken: string };
    }>;
    refreshPromise.finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });
  }
  try {
    const refreshData = await refreshPromise!;
    const newToken = refreshData.data.accessToken;
    res = await makeRequest(newToken);
    if (!res.ok) await parseError(res);
    return res.json() as Promise<T>;
  } catch {
    thunkAPI.dispatch(resetAuth());
    throw new Error("Session or Refresh token expired. Please login again.");
  }
};
