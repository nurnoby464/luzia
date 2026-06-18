import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import {
  EditProductPayload,
  IApiResponse,
  IProduct,
  IProductVariant,
  ProductQuery,
  ProductVariantQuery,
} from "../types/product.type";
import { BASE_URL, parseError, privateHeader, publicHeader } from "./api";
import { handleApiError } from "./handleApiError";

export const GetPublicAllProductVariantAPI = async (
  query: ProductVariantQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortOrder) params.set("sortOder", String(query.sortOrder));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.stock) params.set("stock", String(query.stock));
  const url = `${BASE_URL}/public/product-variant/all-products?${params.toString()}`;
  const res = await fetch(url, { method: "GET", headers: publicHeader() });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load product variant");
  }
};
export const GetPublicAllProductAPI = async (
  query: ProductQuery | undefined,
) => {
  const params = new URLSearchParams();
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortOrder) params.set("sortOder", String(query.sortOrder));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.filter) params.set("filter", query.filter);
  if (query?.category_id) params.set("category_id", query.category_id);

  const url = `${BASE_URL}/public/product?${params.toString()}`;
  const res = await fetch(url, { method: "GET", headers: publicHeader() });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
  // try {
  // } catch (error) {
  //   return handleApiError(error, thunkAPI, "Failed to load products");
  // }
};

export const GetAllProductVariantAPI = async (
  query: ProductVariantQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortOrder) params.set("sortOder", String(query.sortOrder));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.stock) params.set("stock", String(query.stock));
  const url = `${BASE_URL}/product-variant/all-products?${params.toString()}`;
  return await fetchWithAuth<IApiResponse<IProductVariant>>(
    url,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load product variant");
  }
};
export const GetAllProductAPI = async (
  query: ProductQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();
  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", String(query.search));
  if (query?.sortOrder) params.set("sortOder", String(query.sortOrder));
  if (query?.sortBy) params.set("sortBy", String(query.sortBy));
  if (query?.filter) params.set("filter", query.filter);
  if (query?.category_id) params.set("category_id", query.category_id);

  const url = `${BASE_URL}/product?${params.toString()}`;
  return await fetchWithAuth<IApiResponse<IProduct[]>>(
    url,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load products");
  }
};
export const UpdateProductVariant = async (id: string, thunkAPI: ThunkAPI) => {
  const url = `${BASE_URL}/product/${id}`;
  return await fetchWithAuth<IApiResponse<IProduct>>(
    url,
    { method: "PATCH" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to update product");
  }
};

export const GetProductByIdAPI = async (id: string, thunkAPI: ThunkAPI) => {
  const url = `${BASE_URL}/product/${id}`;
  return await fetchWithAuth<IApiResponse<IProduct>>(
    url,
    { method: "GET" },
    thunkAPI,
  );
  try {
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to lode single product ");
  }
};
export const GetPublicProductByIdAPI = async (id: string) => {
  const url = `${BASE_URL}/public/product/${id}`;
  const res = await fetch(url, { method: "GET", headers: publicHeader() });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
  // try {
  // } catch (error) {
  //   return handleApiError(error, thunkAPI, "Failed to lode single product ");
  // }
};

export const EditProductAPI = async (
  data: EditProductPayload,
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<{ data: IProduct }>(
    `${BASE_URL}/product-variant/edit`,
    { method: "PATCH", body: JSON.stringify(data) },
    thunkAPI,
  );
};
