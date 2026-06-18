// services/categoryService.ts

import { BASE_URL, parseError, privateHeader, publicHeader } from "./api";
import { CategoryQuery, ICategory } from "../types/category.type";
import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import { IGlobalApiResponse } from "../types/global";

export const GetPublicAllCategoryAPI = async (
  query: CategoryQuery | undefined,
) => {
  const params = new URLSearchParams();

  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", query.search);
  if (query?.is_active !== undefined)
    params.set("is_active", String(query.is_active));
  if (query?.depth !== undefined) params.set("depth", String(query.depth));
  if (query?.parent_id !== undefined) {
    params.set("parent_id", query.parent_id ?? "null");
  }
  const res = await fetch(`${BASE_URL}/public/category?${params.toString()}`, {
    method: "GET",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

export const GetPublicCategoryByIdAPI = async (id: string) => {
  const res = await fetch(`${BASE_URL}/public/category/${id}`, {
    method: "GET",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

// categoryService.ts

export const GetPublicCategoryTreeAPI = async (
  search: string | undefined, // Only search parameter
) => {
  let url = `${BASE_URL}/public/category/tree`;
console.log("base url",BASE_URL)
  // Add search query parameter if provided
  if (search && search.trim()) {
    url += `?search=${encodeURIComponent(search.trim())}`;
  }

  const res = await fetch(url, {
    method: "GET",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

// Keep separate function for root tree if needed
export const GetPublicCategoryTreeByRootAPI = async (rootId: string) => {
  const url = `${BASE_URL}/public/category/${rootId}/tree`;
  const res = await fetch(url, {
    method: "GET",
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  return result;
};

export const GetAllCategoryAPI = async (
  query: CategoryQuery | undefined,
  thunkAPI: ThunkAPI,
) => {
  const params = new URLSearchParams();

  if (query?.limit) params.set("limit", String(query.limit));
  if (query?.page) params.set("page", String(query.page));
  if (query?.search) params.set("search", query.search);
  if (query?.is_active !== undefined)
    params.set("is_active", String(query.is_active));
  if (query?.depth !== undefined) params.set("depth", String(query.depth));
  if (query?.parent_id !== undefined) {
    params.set("parent_id", query.parent_id ?? "null");
  }

  return await fetchWithAuth<IGlobalApiResponse<ICategory[]>>(
    `${BASE_URL}/category?${params.toString()}`,
    { method: "GET" },
    thunkAPI,
  );
};

export const GetCategoryByIdAPI = async (id: string, thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<IGlobalApiResponse<ICategory>>(
    `${BASE_URL}/category/${id}`,
    {
      method: "GET",
    },
    thunkAPI,
  );
};

// categoryService.ts

export const GetCategoryTreeAPI = async (
  search: string | undefined, // Only search parameter
  thunkAPI: ThunkAPI,
) => {
  let url = `${BASE_URL}/category/tree`;

  // Add search query parameter if provided
  if (search && search.trim()) {
    url += `?search=${encodeURIComponent(search.trim())}`;
  }

  return await fetchWithAuth<IGlobalApiResponse<ICategory[]>>(
    url,
    {
      method: "GET",
    },
    thunkAPI,
  );
};

// Keep separate function for root tree if needed
export const GetCategoryTreeByRootAPI = async (
  rootId: string,
  thunkAPI: ThunkAPI,
) => {
  const url = `${BASE_URL}/category/${rootId}/tree`;
  return await fetchWithAuth<IGlobalApiResponse<ICategory[]>>(
    url,
    {
      method: "GET",
    },
    thunkAPI,
  );
};

// NEW: Create Category API (with image URL)
export const CreateCategoryAPI = async (
  data: {
    name: string;
    parent_id?: string | null;
    image?: string | null;
  },
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<IGlobalApiResponse<ICategory>>(
    `${BASE_URL}/category`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    thunkAPI,
  );
};

// NEW: Update Category API
export const UpdateCategoryAPI = async (
  id: string,
  data: {
    name?: string;
    image?: string | null;
    is_active?: boolean;
  },
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<IGlobalApiResponse<ICategory>>(
    `${BASE_URL}/category/${id}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: privateHeader(),
      body: JSON.stringify(data),
    },
    thunkAPI,
  );
};

// NEW: Delete Category API (soft delete)

export const DeleteCategoryAPI = async (id: string, thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<IGlobalApiResponse<null>>(
    `${BASE_URL}/category/${id}`,
    {
      method: "DELETE",
    },
    thunkAPI,
  );
};
