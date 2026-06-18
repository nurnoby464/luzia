// customerSlice.ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { 
  GetALLCustomerList, 
  GetCustomerByIdAPI, 
  CreateCustomerAPI, 
  UpdateCustomerAPI, 
  DeleteCustomerAPI 
} from "../services/customerServices";
import { handleApiError } from "../services/handleApiError";
import { IGlobalApiResponse } from "../types/global";
import { 
  ICustomer, 
  IAllCustomerQuery, 
  CustomerState,
  CreateCustomerPayload,
  UpdateCustomerPayload 
} from "../types/customer.type";
import { AppThunkConfig, RootState } from "../store";

// ─── Thunks ──────────────────────────────────────────────────────────────────

export const getAllCustomers = createAsyncThunk<
  IGlobalApiResponse<ICustomer[]>,
  IAllCustomerQuery | undefined,
  AppThunkConfig
>("customer/getAll", async (query, thunkAPI) => {
  try {
    return await GetALLCustomerList(query, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load customer list");
  }
});

export const getCustomerById = createAsyncThunk<
  IGlobalApiResponse<ICustomer>,
  string,
  AppThunkConfig
>("customer/getById", async (id, thunkAPI) => {
  try {
    return await GetCustomerByIdAPI(id, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load customer details");
  }
});

export const createCustomer = createAsyncThunk<
  IGlobalApiResponse<ICustomer>,
  CreateCustomerPayload,
  AppThunkConfig
>("customer/create", async (payload, thunkAPI) => {
  try {
    return await CreateCustomerAPI(payload, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to create customer");
  }
});

export const updateCustomer = createAsyncThunk<
  IGlobalApiResponse<ICustomer>,
  { id: string; data: UpdateCustomerPayload },
  AppThunkConfig
>("customer/update", async ({ id, data }, thunkAPI) => {
  try {
    return await UpdateCustomerAPI(id, data, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to update customer");
  }
});

export const deleteCustomer = createAsyncThunk<
  IGlobalApiResponse<null>,
  string,
  AppThunkConfig
>("customer/delete", async (id, thunkAPI) => {
  try {
    return await DeleteCustomerAPI(id, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to delete customer");
  }
});

export const updateCustomerStatus = createAsyncThunk<
  IGlobalApiResponse<ICustomer>,
  { id: string; isActive: boolean },
  AppThunkConfig
>("customer/updateStatus", async ({ id, isActive }, thunkAPI) => {
  try {
    return await UpdateCustomerAPI(id, { isActive }, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to update customer status");
  }
});

// ─── Initial State ───────────────────────────────────────────────────────────

const initialState: CustomerState = {
  customers: [],
  selected: null,
  pagination: null,
  loading: false,
  submitting: false,
  fetching: false,
  error: null,
};

// ─── Slice ───────────────────────────────────────────────────────────────────

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    clearCustomerError(state) {
      state.error = null;
    },
    clearSelectedCustomer(state) {
      state.selected = null;
    },
    resetCustomerState(state) {
      state.customers = [];
      state.selected = null;
      state.pagination = null;
      state.loading = false;
      state.submitting = false;
      state.fetching = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Get All Customers ────────────────────────────────────────────────────
    builder
      .addCase(getAllCustomers.pending, (state) => {
        state.loading = true;
        state.fetching = true;
        state.error = null;
      })
      .addCase(getAllCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.fetching = false;
        state.error = null;
        state.customers = action.payload.data;
        state.pagination = action.payload.pagination ?? null;
      })
      .addCase(getAllCustomers.rejected, (state, action) => {
        state.loading = false;
        state.fetching = false;
        state.error = action.payload as string;
      });

    // ── Get Customer By ID ───────────────────────────────────────────────────
    builder
      .addCase(getCustomerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCustomerById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.selected = action.payload.data;
      })
      .addCase(getCustomerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── Create Customer ──────────────────────────────────────────────────────
    builder
      .addCase(createCustomer.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;
        state.customers.unshift(action.payload.data);
        if (state.pagination) {
          state.pagination.total += 1;
        }
      })
      .addCase(createCustomer.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // ── Update Customer ──────────────────────────────────────────────────────
    builder
      .addCase(updateCustomer.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;
        const index = state.customers.findIndex(
          (c) => c._id === action.payload.data._id
        );
        if (index !== -1) {
          state.customers[index] = action.payload.data;
        }
        if (state.selected?._id === action.payload.data._id) {
          state.selected = action.payload.data;
        }
      })
      .addCase(updateCustomer.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // ── Delete Customer ──────────────────────────────────────────────────────
    builder
      .addCase(deleteCustomer.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;
        const deletedId = action.meta.arg;
        state.customers = state.customers.filter((c) => c._id !== deletedId);
        if (state.pagination) {
          state.pagination.total -= 1;
        }
        if (state.selected?._id === deletedId) {
          state.selected = null;
        }
      })
      .addCase(deleteCustomer.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // ── Update Customer Status ───────────────────────────────────────────────
    builder
      .addCase(updateCustomerStatus.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateCustomerStatus.fulfilled, (state, action) => {
        state.submitting = false;
        state.error = null;
        const index = state.customers.findIndex(
          (c) => c._id === action.payload.data._id
        );
        if (index !== -1) {
          state.customers[index] = action.payload.data;
        }
        if (state.selected?._id === action.payload.data._id) {
          state.selected = action.payload.data;
        }
      })
      .addCase(updateCustomerStatus.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

// ─── Exports ─────────────────────────────────────────────────────────────────

export const { 
  clearCustomerError, 
  clearSelectedCustomer, 
  resetCustomerState 
} = customerSlice.actions;

export const customerReducer = customerSlice.reducer;

// ─── Selectors ───────────────────────────────────────────────────────────────

export const selectCustomers = (state: RootState) => state.customer.customers;
export const selectSelectedCustomer = (state: RootState) => state.customer.selected;
export const selectCustomerPagination = (state: RootState) => state.customer.pagination;
export const selectCustomerLoading = (state: RootState) => state.customer.loading;
export const selectCustomerFetching = (state: RootState) => state.customer.fetching;
export const selectCustomerSubmitting = (state: RootState) => state.customer.submitting;
export const selectCustomerError = (state: RootState) => state.customer.error;