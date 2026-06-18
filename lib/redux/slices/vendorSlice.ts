// lib/redux/slices/productSlice.ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  CreateVendorAPI,
  DeleteVendorAPI,
  GetAllVendorAPI,
  UpdateVendorAPI,
} from "../services/vendorservices";
import type {
  VendorFormData,
  VendorQuery,
  VendorResponse,
  VendorState,
  VendorUpdatePayload,
} from "../types/vendor.types";
import type { AppThunkConfig, RootState } from "../store";
import { handleApiError } from "../services/handleApiError";

export const getAllVendor = createAsyncThunk<
  VendorResponse,
  VendorQuery | undefined,
  AppThunkConfig
>("/vendor", async (query, thunkAPI) => {
  try {
    return await GetAllVendorAPI(query,thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load vendor list");
  }
});

export const createVendor = createAsyncThunk<
  VendorResponse,
  VendorFormData,
  AppThunkConfig
>("vendor/create", async (body, thunkAPI) => {
  try {
    return await CreateVendorAPI(body,thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to create vendor");
  }
});

export const deleteVendor = createAsyncThunk<
  VendorResponse,
  string,
  AppThunkConfig
>("vendor/delete", async (id, thunkAPI) => {
  try {
    return await DeleteVendorAPI(id,thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to delete vendor");
  }
});

export const updateVendor = createAsyncThunk<
  VendorResponse,
  VendorUpdatePayload,
  AppThunkConfig
>("vendor/update", async (body, thunkAPI) => {
  try {
    return await UpdateVendorAPI(body,thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to update vendor");
  }
});

const initialState: VendorState = {
  vendor: [],
  loading: false,
  pagination: null,
  submitting: false,
  error: null,
};

const vendorSlice = createSlice({
  name: "vendor",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllVendor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.vendor = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(createVendor.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createVendor.fulfilled, (state, action) => {
        state.submitting = false;
        state.vendor = action.payload.data;
        state.error = null;
      })
      .addCase(createVendor.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(deleteVendor.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteVendor.fulfilled, (state, action) => {
        state.submitting = false;
        state.vendor = action.payload.data;
        state.error = null;
      })
      .addCase(deleteVendor.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(updateVendor.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateVendor.fulfilled, (state, action) => {
        state.submitting = false;
        state.vendor = action.payload.data;
        state.error = null;
      })
      .addCase(updateVendor.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export default vendorSlice.reducer;

export const selectVendor = (s: RootState) => s.vendor.vendor;
export const selectVendorPagination = (s: RootState) => s.vendor.pagination;
export const selectVendorLoading = (s: RootState) => s.vendor.loading;
export const selectVendorSubmitting = (s: RootState) => s.vendor.submitting;
export const selectVendorError = (s: RootState) => s.vendor.error;
