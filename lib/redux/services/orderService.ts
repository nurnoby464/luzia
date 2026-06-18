import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import {
  ICreateOrderPayload,
  IMyOrder,
  IOrder,
  IOrderStatusCounts,
  IQueryMyOrder,
  OrderQuery,
} from "../types/order.type";
import { BASE_URL, parseError, publicHeader } from "./api";
import { IGlobalApiResponse } from "../types/global";

const ORDER_BASE_URL = `${BASE_URL}/order`;

export const CreateOrderAPI = async (payload: ICreateOrderPayload) => {
  const res = await fetch(`${ORDER_BASE_URL}`, {
    method: "POST",
    headers: publicHeader(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

export const GetAllOrderAPI = async (
  query: OrderQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.sortOrder) params.set("sortOrder", String(query.sortOrder));
  if (query?.orderStatus) params.set("orderStatus", String(query.orderStatus));
  if (query?.paymentStatus)
    params.set("paymentStatus", String(query.paymentStatus));
  if (query?.customerId) params.set("customerId", String(query.customerId));

  return await fetchWithAuth<IGlobalApiResponse<IOrder[], IOrderStatusCounts>>(
    `${ORDER_BASE_URL}?${params.toString()}`,
    { method: "GET" },
    thunkAPI,
  );
};
export const GetMyOrderAPI = async (
  query: IQueryMyOrder | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.search) params.set("search", String(query.search));
  if(query?.order_status) params.set("order_status",String(query.order_status))
  // if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  // if (query?.sortOrder) params.set("sortOrder", String(query.sortOrder));
  // if (query?.orderStatus) params.set("orderStatus", String(query.orderStatus));
  // if (query?.paymentStatus)
  //   params.set("paymentStatus", String(query.paymentStatus));

  return await fetchWithAuth<IGlobalApiResponse<IMyOrder[]>>(
    `${ORDER_BASE_URL}/my-orders?${params.toString()}`,
    { method: "GET" },
    thunkAPI,
  );
};
