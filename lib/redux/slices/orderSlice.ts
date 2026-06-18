import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { CreateOrderAPI, GetAllOrderAPI, GetMyOrderAPI } from "../services/orderService";
import { handleApiError } from "../services/handleApiError";
import { IGlobalApiResponse } from "../types/global";
import {
  ICreateOrderPayload,
  IMyOrder,
  IOrder,
  IOrderStatusCounts,
  IQueryMyOrder,
  OrderQuery,
  OrderState,
} from "../types/order.type";
import { AppThunkConfig, RootState } from "../store";

export const createOrder = createAsyncThunk<
  IGlobalApiResponse<IOrder>,
  ICreateOrderPayload,
  AppThunkConfig
>("order/create", async (payload, thunkAPI) => {
  try {
    return await CreateOrderAPI(payload);
  } catch (err) {
    return handleApiError(err, thunkAPI);
  }
});

export const getOrders = createAsyncThunk<
  IGlobalApiResponse<IOrder[], IOrderStatusCounts>,
  OrderQuery | undefined,
  AppThunkConfig
>("order/getall", async (query, thunkAPI) => {
  try {
    return await GetAllOrderAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load orders");
  }
});

export const getMyOrders = createAsyncThunk<
  IGlobalApiResponse<IMyOrder[]>,
  IQueryMyOrder | undefined,
  AppThunkConfig
>("order/myOrder", async (query, thunkAPI) => {
  try {
    return await GetMyOrderAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load orders");
  }
});

const initialState: OrderState = {
  orders: [],
  myOrders:[],
  pagination: null,
  singleOrder: null,
  loading: false,
  error: null,
  submitting: false,
  orderStatusCounts: null,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    resetOrder(state) {
      state.error = null;
      state.loading = false;
      state.orders = [];
      state.singleOrder = null;
      state.pagination = null;
      state.submitting = false;
      state.orderStatusCounts = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.error = null;
        state.submitting = false;
        state.singleOrder = action.payload.data;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.error = action.payload as string;
        state.submitting = false;
      });
    // get all orders
    builder
      .addCase(getOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrders.fulfilled, (state, action) => {
        state.error = null;
        state.loading = false;
        state.orders = action.payload.data;
        state.pagination = action.payload.pagination!;
        state.orderStatusCounts =
          (action.payload.meta as IOrderStatusCounts) ?? null;
      })
      .addCase(getOrders.rejected, (state, action) => {
        state.error = action.payload as string;
        state.loading = false;
      });
    builder
      .addCase(getMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyOrders.fulfilled, (state, action) => {
        state.error = null;
        state.loading = false;
        state.myOrders = action.payload.data;
        state.pagination = action.payload.pagination!;
      })
      .addCase(getMyOrders.rejected, (state, action) => {
        state.error = action.payload as string;
        state.loading = false;
      });
  },
});

export const { resetOrder } = orderSlice.actions;
export const orderReducer = orderSlice.reducer;

export const selectSingleOrder = (s: RootState) => s.order.singleOrder;
export const selectOrderLoading = (s: RootState) => s.order.loading;
export const selectOrderSubmitting = (s: RootState) => s.order.submitting;
export const selectOrders = (s: RootState) => s.order.orders;
export const selectMyOrders = (s: RootState) => s.order.myOrders;
export const selectOrderPagination = (s: RootState) => s.order.pagination;
export const selectOrderStatusCounts = (s: RootState) =>
  s.order.orderStatusCounts;
