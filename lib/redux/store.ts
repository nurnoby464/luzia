import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import productReducer from "./slices/productsSlice";
import vendorReducer from "./slices/vendorSlice";
import purchaseReducer from "./slices/purchaseSlice";
import categoryReducer from "./slices/categorySlice";
import { SessionLimitError } from "./types/auth.types";
import { orderReducer } from "./slices/orderSlice";
import { customerReducer } from "./slices/customerSlice";
import { saleReducer } from "./slices/saleServices";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    vendor: vendorReducer,
    product: productReducer,
    purchase: purchaseReducer,
    category: categoryReducer,
    order: orderReducer,
    customer: customerReducer,
    sale: saleReducer,
  },
});
export type AppThunkConfig = {
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string | SessionLimitError;
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
