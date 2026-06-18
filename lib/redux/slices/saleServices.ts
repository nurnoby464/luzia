import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { CreateSaleAPI } from "../services/saleServices";
import { IGlobalApiResponse } from "../types/global";
import { CreateSalePayload, ISaleState } from "../types/sale.type";
import { AppThunkConfig, RootState } from "../store";
import { handleApiError } from "../services/handleApiError";

export const createSale = createAsyncThunk<
  IGlobalApiResponse<null>,
  CreateSalePayload,
  AppThunkConfig
>("sale/create", async (payload, thunkAPI) => {
  try {
    return await CreateSaleAPI(payload, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to create sale");
  }
});

const initialState: ISaleState = {
  sales: [],
  selected: null,
  submitting: false,
  loading: false,
  error: null,
};

const saleSlice = createSlice({
  name: "sale",
  initialState,
  reducers: {
    clearSaleError: (state) => {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(createSale.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createSale.fulfilled, (state) => {
        state.submitting = false;
        state.error = null;
      })
      .addCase(createSale.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});
export const { clearSaleError } = saleSlice.actions;
export const saleReducer = saleSlice.reducer;

export const  selectSubmitting = (s:RootState)=> s.sale.submitting;
