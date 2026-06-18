// lib/redux/slices/productSlice.ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  EditProductAPI,
  GetAllProductAPI,
  GetAllProductVariantAPI,
  GetProductByIdAPI,
  GetPublicAllProductAPI,
  GetPublicProductByIdAPI,
} from "../services/productService";
import type { AppThunkConfig, RootState } from "../store";
import { handleApiError } from "../services/handleApiError";
import {
  EditProductPayload,
  IApiResponse,
  IProduct,
  IProductVariant,
  ProductQuery,
  ProductState,
  ProductVariantQuery,
} from "../types/product.type";

export const getAllProductVariant = createAsyncThunk<
  IApiResponse<IProductVariant>,
  ProductVariantQuery | undefined,
  AppThunkConfig
>("product/variant", async (query, thunkAPI) => {
  try {
    return await GetAllProductVariantAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Product variant list");
  }
});
export const getAllProduct = createAsyncThunk<
  IApiResponse<IProduct[]>,
  ProductQuery | undefined,
  AppThunkConfig
>("product/getAll", async (query, thunkAPI) => {
  try {
    return await GetAllProductAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Product list");
  }
});

export const getPublicAllProduct = createAsyncThunk<
  IApiResponse<IProduct[]>,
  ProductQuery | undefined,
  AppThunkConfig
>("product/public/getAll", async (query, thunkAPI) => {
  try {
    return await GetPublicAllProductAPI(query);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Product list");
  }
});

export const getProductById = createAsyncThunk<
  IApiResponse<IProduct>,
  string,
  AppThunkConfig
>("product/getById", async (id, thunkAPI) => {
  try {
    return await GetProductByIdAPI(id, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load Product");
  }
});

export const getPublicProductById = createAsyncThunk<
  IApiResponse<IProduct>,
  string,
  AppThunkConfig
>("product/public/getById", async (id, thunkAPI) => {
  try {
    return await GetPublicProductByIdAPI(id);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load Product");
  }
});

export const editProductApi = createAsyncThunk<
  { data: IProduct },
  EditProductPayload,
  AppThunkConfig
>("purchase/editProduct", async (payload, thunkAPI) => {
  try {
    return await EditProductAPI(payload, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to update product");
  }
});

const initialState: ProductState = {
  products: [],
  selected: null,
  productVariant: null,
  pagination: null,
  fetching: false,
  loading: false,
  submitting: false, // for create/update
  error: null,
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    clearProductError(state) {
      state.error = null;
    },
    clearSelectedProduct(state) {
      state.selected = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllProductVariant.pending, (state) => {
        if (state.productVariant) {
          state.fetching = true;
        } else {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(getAllProductVariant.fulfilled, (state, action) => {
        state.loading = false;
        state.fetching = false;
        state.productVariant = action.payload.data;
        state.error = null;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllProductVariant.rejected, (state, action) => {
        state.loading = false;
        state.fetching = false;
        state.error = action.payload as string;
      });
    // Private Product List
    builder
      .addCase(getAllProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.products = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAllProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(getProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload.data;
      })
      .addCase(getProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // public product list
    builder
      .addCase(getPublicAllProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicAllProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.products = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getPublicAllProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(getPublicProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload.data;
      })
      .addCase(getPublicProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

      builder
            .addCase(editProductApi.pending, (state) => {
              state.submitting = true;
              state.error = null;
            })
            .addCase(editProductApi.fulfilled, (state) => {
              state.submitting = false;
              // state.purchases = [action.payload.data, ...state.purchases];
            })
            .addCase(editProductApi.rejected, (state, action) => {
              state.submitting = false;
              state.error = action.payload as string;
            });
  },
});
export const { clearProductError, clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;

export const selectProducts = (s: RootState) => s.product.products;
export const selectProductVariant = (s: RootState) => s.product.productVariant;
export const selectProductVariantPagination = (s: RootState) =>
  s.product.pagination;
export const selectSelectedProduct = (s: RootState) => s.product.selected;
export const selectProductPagination = (s: RootState) => s.product.pagination;
export const selectProductLoading = (s: RootState) => s.product.loading;
export const selectProductSubmitting = (s: RootState) => s.product.submitting;
export const selectProductError = (s: RootState) => s.product.error;
export const selectProductFetching = (s: RootState) => s.product.fetching;
