import { BASE_URL, privateHeader } from "./api";
import { fetchWithAuth, ThunkAPI } from "@/lib/middleware/fetchWithAuth";
import { CreateSalePayload } from "../types/sale.type";
import { IGlobalApiResponse } from "../types/global";

export const CreateSaleAPI = async (
  payload: CreateSalePayload,
  thunkAPI: ThunkAPI,
) => {
  const BASE_URL_SALE = `${BASE_URL}/sales`;
  return await fetchWithAuth<IGlobalApiResponse<null>>(
    BASE_URL_SALE,
    {
      method: "POST",
      headers: privateHeader(),
      body: JSON.stringify(payload),
    },
    thunkAPI,
  );
};
