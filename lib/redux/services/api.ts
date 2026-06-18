import { Session } from "../types/auth.types";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const publicHeader = () => ({
  "Content-Type": "application/json",
  "x-company-id": process.env.NEXT_PUBLIC_COMPANY_ID!,
});

export const privateHeader = (token?: string) => {
  const accessToken =
    token ?? localStorage.getItem("rupbaan_accessToken") ?? "";
  return {
    "Content-Type": "application/json",
    "x-company-id": process.env.NEXT_PUBLIC_COMPANY_ID!,
    Authorization: `Bearer ${accessToken}`,
  };
};

export const parseError = async (res: Response): Promise<never> => {
  const err = await res.json();
  const baseError = {
    status: res.status,
    success: false,
  };

  if (err.requiresSessionCleanup) {
    throw { ...baseError, isSessionLimit: true, ...err };
  }
  if (err.errors && err.errors.length > 0) {
    const messages = err.errors
      .map((e: { field: string; message: string }) => e.message)
      .join(", ");
    throw { ...baseError, message: messages };
  }
  throw { ...baseError, message: err.message ?? "something went wrong" };
};

export type ApiError = {
  success: false;
  message: string;
  status: number;
  errors?: { field: string; message: string }[];
  isSessionLimit?: boolean;
  sessions?: Session[];
};

// export const isApiError = (err: unknown): err is ApiError => {
//   return typeof err === "object" && err !== null && "status" in err;
// };

export const isApiError = (err: unknown): err is ApiError => {
  if (typeof err !== "object" || err === null) return false;

  const e = err as Record<string, unknown>;

  return (
    e.success === false &&
    typeof e.message === "string" &&
    typeof e.status === "number"
  );
};
