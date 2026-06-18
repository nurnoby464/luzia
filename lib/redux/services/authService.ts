import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import {
  IUser,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  UpdateCompanyPayload,
} from "../types/auth.types";
import { BASE_URL, parseError, privateHeader, publicHeader } from "./api";
import { IGlobalApiResponse } from "../types/global";

export const loginAPI = async (data: LoginPayload) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: publicHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  localStorage.setItem("rupbaan_user", JSON.stringify(result.data.user));
  localStorage.setItem("rupbaan_accessToken", result.data.accessToken);

  return result;
};

export const logoutAPI = async () => {
  const res = await fetch(`${BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  return res.json();
};

export const refreshTokenAPI = async () => {
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: publicHeader(),
  });
  if (!res.ok) await parseError(res);
  const result = await res.json();
  localStorage.setItem("rupbaan_accessToken", result.data.accessToken);
  return result;
};

export const registerAPI = async (data: RegisterPayload) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: publicHeader(),
    body: JSON.stringify(data),
  });
  if (!res.ok) await parseError(res);
  return res.json();
};

export const deleteSessionAPI = async (userId: string, sessionId: string) => {
  const res = await fetch(`${BASE_URL}/auth/session/${userId}/${sessionId}`, {
    method: "DELETE",
  });
  if (!res.ok) await parseError(res);
  return res.json();
};
export const getMeAPI = async (thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<LoginResponse>(
    `${BASE_URL}/auth/me/`,
    {
      method: "GET",
      headers: privateHeader(),
    },
    thunkAPI,
  );
};
export const updatePasswordAPI = async (
  password: { newPassword: string; oldPassword: string },
  thunkAPI: ThunkAPI,
) => {
  return await fetchWithAuth<IGlobalApiResponse<null>>(
    `${BASE_URL}/auth/update-password/`,
    {
      method: "PATCH",
      headers: privateHeader(),
      body: JSON.stringify(password),
    },
    thunkAPI,
  );
};

export const GetMyCompanyInfo = async() => {
  const res = await fetch(`${BASE_URL}/company/my-company`, {
    method: "GET",
    headers: publicHeader()
  });
  if (!res.ok) await parseError(res);
  return res.json();
};

export const UpdateMyCompanyAPI = async (payload:UpdateCompanyPayload,thunkAPI: ThunkAPI) => {
  return await fetchWithAuth<IGlobalApiResponse<null>>(
    `${BASE_URL}/company/my-company`,
    {
      method: "PATCH",
      headers: privateHeader(),
      body:JSON.stringify(payload)
    },
    thunkAPI,
  );
};
