import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import {
  CreatePurchasePayload,
  Purchase,
  PurchaseDetailResponse,
  PurchaseListResponse,
  PurchaseQuery,
  UpdatePaymentPayload,
  UpdateStockPayload,
} from "../types/purchase.type";
import { BASE_URL } from "./api";
import { handleApiError } from "./handleApiError";

export const GetAllPurchasesAPI = async (
  query: PurchaseQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.status) params.set("status", query.status);
  return await fetchWithAuth<PurchaseListResponse>(
    `${BASE_URL}/purchase?${params.toString()}`,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load all purchase");
  }
};

export const GetPurchaseByIdAPI = async (id: string, thunkAPI: ThunkAPI) => {
  const url = `${BASE_URL}/purchase/${id}`;
  return await fetchWithAuth<PurchaseDetailResponse>(
    url,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load purchase");
  }
};

export const CreatePurchaseAPI = async (
  data: CreatePurchasePayload,
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<PurchaseDetailResponse>(
    `${BASE_URL}/purchase`,
    { method: "POST", body: JSON.stringify(data) },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to create purchase");
  }
};


export const DeletePurchaseAPI = async (id: string, thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<PurchaseDetailResponse>(
    `${BASE_URL}/purchase/${id}`,
    { method: "DELETE" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Delete successfully");
  }
};

export const UpdateStockAPI = async (
  data: UpdateStockPayload,
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<{ data: Purchase }>(
    `${BASE_URL}/purchase/update-stock`,
    { method: "PATCH", body: JSON.stringify(data) },
    thunkAPI,
  );
};
export const UpdatePaymentAPI = async (
  data: UpdatePaymentPayload,
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<{ data: Purchase }>(
    `${BASE_URL}/purchase/${data.purchaseId}`,
    { method: "PATCH", body: JSON.stringify(data) },
    thunkAPI,
  );
};
