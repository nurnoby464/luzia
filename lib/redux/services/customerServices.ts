// customerServices.ts
import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import { BASE_URL, parseError, privateHeader, publicHeader } from "./api";
import { IGlobalApiResponse } from "../types/global";
import { ICustomer, IAllCustomerQuery, CreateCustomerPayload, UpdateCustomerPayload } from "../types/customer.type";

// ─── Public APIs ────────────────────────────────────────────────────────────

export const GetPublicCustomerListAPI = async (
  query: IAllCustomerQuery | undefined
) => {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.search) params.set("search", query.search);
  if (query?.sort_by) params.set("sort_by", query.sort_by);
  if (query?.sort_order) params.set("sort_order", query.sort_order);
  
  const res = await fetch(`${BASE_URL}/public/customer?${params.toString()}`, {
    method: "GET",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

export const GetPublicCustomerByIdAPI = async (id: string) => {
  const res = await fetch(`${BASE_URL}/public/customer/${id}`, {
    method: "GET",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

// ─── Private APIs (Admin) ───────────────────────────────────────────────────

export const GetALLCustomerList = async (
  query: IAllCustomerQuery | undefined,
  thunkAPI: ThunkAPI
) => {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.search) params.set("search", query.search);
  if (query?.sort_by) params.set("sort_by", query.sort_by);
  if (query?.sort_order) params.set("sort_order", query.sort_order);
  if (query?.is_active !== undefined) params.set("is_active", String(query.is_active));
  if (query?.due_greater_than) params.set("due_greater_than", String(query.due_greater_than));
  if (query?.due_less_than) params.set("due_less_than", String(query.due_less_than));
  
  return await fetchWithAuth<IGlobalApiResponse<ICustomer[]>>(
    `${BASE_URL}/customer?${params.toString()}`,
    { method: "GET" },
    thunkAPI
  );
};

export const GetCustomerByIdAPI = async (id: string, thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<IGlobalApiResponse<ICustomer>>(
    `${BASE_URL}/customer/${id}`,
    { method: "GET" },
    thunkAPI
  );
};

export const CreateCustomerAPI = async (
  data: CreateCustomerPayload,
  thunkAPI: ThunkAPI
) => {
  return await fetchWithAuth<IGlobalApiResponse<ICustomer>>(
    `${BASE_URL}/customer`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    thunkAPI
  );
};

export const UpdateCustomerAPI = async (
  id: string,
  data: UpdateCustomerPayload,
  thunkAPI: ThunkAPI
) => {
  return await fetchWithAuth<IGlobalApiResponse<ICustomer>>(
    `${BASE_URL}/customer/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    thunkAPI
  );
};

export const DeleteCustomerAPI = async (id: string, thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<IGlobalApiResponse<null>>(
    `${BASE_URL}/customer/${id}`,
    { method: "DELETE" },
    thunkAPI
  );
};