import {
  Purchase,
  PurchaseDetailResponse,
  UpdatePaymentPayload,
  UpdateStockPayload,
} from "./../types/purchase.type";
// lib/redux/slices/purchaseSlice.ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  GetAllPurchasesAPI,
  GetPurchaseByIdAPI,
  CreatePurchaseAPI,
  DeletePurchaseAPI,
  UpdateStockAPI,
  UpdatePaymentAPI,
} from "../services/purchaseService";
import type { AppThunkConfig, RootState } from "../store";
import {
  CreatePurchasePayload,
  PurchaseListResponse,
  PurchaseQuery,
  PurchaseState,
} from "../types/purchase.type";
import { handleApiError } from "../services/handleApiError";

// ── Thunks ───────────────────────────────────────────────────────

export const getAllPurchases = createAsyncThunk<
  PurchaseListResponse,
  PurchaseQuery | undefined,
  AppThunkConfig
  // ← add
>("purchase/getAll", async (query, thunkAPI) => {
  try {
    return await GetAllPurchasesAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load purchases");
  }
});

export const getPurchaseById = createAsyncThunk<
  PurchaseDetailResponse,
  string,
  AppThunkConfig
>("purchase/getById", async (id, thunkAPI) => {
  try {
    return await GetPurchaseByIdAPI(id, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load purchase");
  }
});

export const createPurchase = createAsyncThunk<
  { data: Purchase },
  CreatePurchasePayload,
  AppThunkConfig
>("purchase/create", async (payload, thunkAPI) => {
  try {
    return await CreatePurchaseAPI(payload, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to create purchase");
  }
});

export const deletePurchase = createAsyncThunk<string, string, AppThunkConfig>(
  "purchase/delete",
  async (id, thunkAPI) => {
    try {
      await DeletePurchaseAPI(id, thunkAPI);
      return id;
    } catch (err) {
      return handleApiError(err, thunkAPI, "Failed to delete purchase");
    }
  },
);

export const updateStock = createAsyncThunk<
  { data: Purchase },
  UpdateStockPayload,
  AppThunkConfig
>("purchase/updateStock", async (payload, thunkAPI) => {
  try {
    return await UpdateStockAPI(payload, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to update stock");
  }
});
export const updatePurchasePayment = createAsyncThunk<
  { data: Purchase },
  UpdatePaymentPayload,
  AppThunkConfig
>("purchase/updatePayment", async (payload, thunkAPI) => {
  try {
    return await UpdatePaymentAPI(payload, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to update payment");
  }
});

// ── Initial state ────────────────────────────────────────────────

const initialState: PurchaseState = {
  purchases: [],
  selected: null,
  pagination: null,
  loading: false,
  submitting: false,
  error: null,
};

// ── Slice ────────────────────────────────────────────────────────

const purchaseSlice = createSlice({
  name: "purchase",
  initialState,
  reducers: {
    clearPurchaseError(state) {
      state.error = null;
    },
    clearSelectedPurchase(state) {
      state.selected = null;
    },
  },
  extraReducers: (builder) => {
    // getAll
    builder
      .addCase(getAllPurchases.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllPurchases.fulfilled, (state, action) => {
        state.loading = false;
        state.purchases = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllPurchases.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // getById
    builder
      .addCase(getPurchaseById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getPurchaseById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload.data;
      })
      .addCase(getPurchaseById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // create — uses submitting flag so table stays visible
    builder
      .addCase(createPurchase.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createPurchase.fulfilled, (state, action) => {
        state.submitting = false;
        state.purchases = [action.payload.data, ...state.purchases];
      })
      .addCase(createPurchase.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // updatePayment
    builder
      .addCase(updatePurchasePayment.pending, (state) => {
        state.submitting = true;
      })
      .addCase(updatePurchasePayment.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload.data;
        state.purchases = state.purchases.map((p) =>
          p._id === updated._id ? updated : p,
        );
        if (state.selected?._id === updated._id) {
          state.selected = updated;
        }
      })
      .addCase(updatePurchasePayment.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(updateStock.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateStock.fulfilled, (state) => {
        state.submitting = false;
        // state.purchases = [action.payload.data, ...state.purchases];
      })
      .addCase(updateStock.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // builder
    //   .addCase(updatePayment.pending, (state) => {
    //     state.submitting = true;
    //     state.error = null;
    //   })
    //   .addCase(updatePayment.fulfilled, (state) => {
    //     state.submitting = false;
    //     // state.purchases = [action.payload.data, ...state.purchases];
    //   })
    //   .addCase(updatePayment.rejected, (state, action) => {
    //     state.submitting = false;
    //     state.error = action.payload as string;
    //   });

    // delete
    // builder
    //   .addCase(deletePurchase.pending, (state) => {
    //     state.submitting = true;
    //   })
    //   .addCase(deletePurchase.fulfilled, (state, action) => {
    //     state.submitting = false;
    //     state.purchases = state.purchases.filter(
    //       (p) => p._id !== action.payload,
    //     );
    //     if (state.selected?._id === action.payload) {
    //       state.selected = null;
    //     }
    //   })
    //   .addCase(deletePurchase.rejected, (state, action) => {
    //     state.submitting = false;
    //     state.error = action.payload as string;
    //   });
  },
});

export const { clearPurchaseError, clearSelectedPurchase } =
  purchaseSlice.actions;
export default purchaseSlice.reducer;

// ── Selectors ────────────────────────────────────────────────────
export const selectPurchases = (s: RootState) => s.purchase.purchases;
export const selectSelectedPurchase = (s: RootState) => s.purchase.selected;
export const selectPurchasePagination = (s: RootState) => s.purchase.pagination;
export const selectPurchaseLoading = (s: RootState) => s.purchase.loading;
export const selectPurchaseSubmitting = (s: RootState) => s.purchase.submitting;
export const selectPurchaseError = (s: RootState) => s.purchase.error;
