import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import {
  VendorFormData,
  VendorQuery,
  VendorResponse,
  VendorUpdatePayload,
} from "../types/vendor.types";
import { BASE_URL, parseError, privateHeader } from "./api";
import { AppThunkConfig } from "../store";
import { handleApiError } from "./handleApiError";

export const GetAllVendorAPI = async (
  query: VendorQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.sortOrder) params.set("sortOrder", String(query.sortOrder));
  if (query?.search) params.set("search", String(query.search));
  const url = `${BASE_URL}/vendor?is_active=true&${params}`;
  return await fetchWithAuth<VendorResponse>(
    url,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load vendor list");
  }
};

export const CreateVendorAPI = async (
  body: VendorFormData,
  thunkAPI: ThunkAPI,
) => {
  const url = `${BASE_URL}/vendor`;
  return await fetchWithAuth<VendorResponse>(
    url,
    { method: "POST", body: JSON.stringify(body) },
    thunkAPI,
  );
  try {
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load vendor list");
  }
};

export const DeleteVendorAPI = async (id: string, thunkAPI: ThunkAPI) => {
  const url = `${BASE_URL}/vendor/${id}`;
  return await fetchWithAuth<VendorResponse>(
    url,
    { method: "DELETE" },
    thunkAPI,
  );
  try {
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load vendor list");
  }
};

export const UpdateVendorAPI = async (
  body: VendorUpdatePayload,
  thunkAPI: ThunkAPI,
) => {
  const { _id, ...rest } = body;
  const url = `${BASE_URL}/vendor/${_id}`;
  return await fetchWithAuth<VendorResponse>(
    url,
    { method: "PATCH", body: JSON.stringify(rest) },
    thunkAPI,
  );
  try {
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load vendor list");
  }
};
