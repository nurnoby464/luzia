// slices/categorySlice.ts

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  GetAllCategoryAPI,
  GetCategoryByIdAPI,
  GetCategoryTreeAPI,
  CreateCategoryAPI,
  UpdateCategoryAPI,
  DeleteCategoryAPI,
  GetCategoryTreeByRootAPI,
  GetPublicAllCategoryAPI,
  GetPublicCategoryByIdAPI,
  GetPublicCategoryTreeAPI,
  GetPublicCategoryTreeByRootAPI,
} from "../services/categoryService";
import type { AppThunkConfig, RootState } from "../store";
import { handleApiError } from "../services/handleApiError";
import {
  CategoryQuery,
  CategoryState,
  ICategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "../types/category.type";
import { IApiResponse } from "../types/product.type";
import { IGlobalApiResponse } from "../types/global";

// ── Thunks ──────────────────────────────────────────────────────

// Get flat list with pagination
export const getAllCategory = createAsyncThunk<
  IApiResponse<ICategory[]>,
  CategoryQuery | undefined,
  AppThunkConfig
>("category/getAll", async (query, thunkAPI) => {
  try {
    return await GetAllCategoryAPI(query, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category list");
  }
});

// Get single category by ID
export const getCategoryById = createAsyncThunk<
  IApiResponse<ICategory>,
  string,
  AppThunkConfig
>("category/getById", async (id, thunkAPI) => {
  try {
    return await GetCategoryByIdAPI(id, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category");
  }
});

// NEW: Get category tree (nested structure)
// categorySlice.ts

// Main tree with optional search
export const getCategoryTree = createAsyncThunk<
  IGlobalApiResponse<ICategory[]>,
  { search?: string } | undefined, // Only search parameter
  AppThunkConfig
>("category/getTree", async (params, thunkAPI) => {
  try {
    return await GetCategoryTreeAPI(params?.search, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category tree");
  }
});

// Separate thunk for root-specific tree (if needed)
export const getCategoryTreeByRoot = createAsyncThunk<
  IGlobalApiResponse<ICategory[]>,
  string,
  AppThunkConfig
>("category/getTreeByRoot", async (rootId, thunkAPI) => {
  try {
    return await GetCategoryTreeByRootAPI(rootId, thunkAPI);
  } catch (err) {
    return handleApiError(
      err,
      thunkAPI,
      "Failed to load Category tree by root",
    );
  }
});

// Get flat list with pagination
export const getPublicAllCategory = createAsyncThunk<
  IApiResponse<ICategory[]>,
  CategoryQuery | undefined,
  AppThunkConfig
>("category/public/getAll", async (query, thunkAPI) => {
  try {
    return await GetPublicAllCategoryAPI(query);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category list");
  }
});

// Get single category by ID
export const getPublicCategoryById = createAsyncThunk<
  IApiResponse<ICategory>,
  string,
  AppThunkConfig
>("category/public/getById", async (id, thunkAPI) => {
  try {
    return await GetPublicCategoryByIdAPI(id);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category");
  }
});

// NEW: Get category tree (nested structure)
// categorySlice.ts

// Main tree with optional search
export const getPublicCategoryTree = createAsyncThunk<
  IGlobalApiResponse<ICategory[]>,
  { search?: string } | undefined, // Only search parameter
  AppThunkConfig
>("category/public/getTree", async (params, thunkAPI) => {
  try {
    return await GetPublicCategoryTreeAPI(params?.search);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to load Category tree");
  }
});

// Separate thunk for root-specific tree (if needed)
export const getPublicCategoryTreeByRoot = createAsyncThunk<
  IGlobalApiResponse<ICategory[]>,
  string,
  AppThunkConfig
>("category/public/getTreeByRoot", async (rootId, thunkAPI) => {
  try {
    return await GetPublicCategoryTreeByRootAPI(rootId);
  } catch (err) {
    return handleApiError(
      err,
      thunkAPI,
      "Failed to load Category tree by root",
    );
  }
});

// NEW: Create category
export const createCategory = createAsyncThunk<
  IApiResponse<ICategory>,
  CreateCategoryPayload,
  AppThunkConfig
>("category/create", async (payload, thunkAPI) => {
  try {
    return await CreateCategoryAPI(payload, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to create category");
  }
});

// NEW: Update category
export const updateCategory = createAsyncThunk<
  IApiResponse<ICategory>,
  { id: string; data: UpdateCategoryPayload },
  AppThunkConfig
>("category/update", async ({ id, data }, thunkAPI) => {
  try {
    return await UpdateCategoryAPI(id, data, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to update category");
  }
});

// NEW: Delete category (soft delete)
export const deleteCategory = createAsyncThunk<
  IApiResponse<null>,
  string,
  AppThunkConfig
>("category/delete", async (id, thunkAPI) => {
  try {
    return await DeleteCategoryAPI(id, thunkAPI);
  } catch (err) {
    return handleApiError(err, thunkAPI, "Failed to delete category");
  }
});

// ── Initial State ───────────────────────────────────────────────

const initialState: CategoryState = {
  categories: [],
  categoryTree: [],
  selected: null,
  pagination: null,
  loading: false,
  submitting: false,
  error: null,
};

// ── Slice ──────────────────────────────────────────────────────

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    clearCategoryError(state) {
      state.error = null;
    },
    clearSelectedCategory(state) {
      state.selected = null;
    },
    // Optimistic update: add new category to tree locally
    addCategoryToTree(state, action) {
      const newCategory = action.payload;
      if (!newCategory.parent_id) {
        // Add as root
        state.categoryTree.push(newCategory);
      } else {
        // Add as child - find parent and push
        const addToParent = (nodes: ICategory[]): boolean => {
          for (const node of nodes) {
            if (node._id === newCategory.parent_id) {
              if (!node.children) node.children = [];
              node.children.push(newCategory);
              return true;
            }
            if (node.children && addToParent(node.children)) return true;
          }
          return false;
        };
        addToParent(state.categoryTree);
      }
    },
    // Optimistic update: remove category from tree
    removeCategoryFromTree(state, action) {
      const categoryId = action.payload;
      const removeFromTree = (nodes: ICategory[]): ICategory[] => {
        return nodes.filter((node) => {
          if (node._id === categoryId) return false;
          if (node.children) {
            node.children = removeFromTree(node.children);
          }
          return true;
        });
      };
      state.categoryTree = removeFromTree(state.categoryTree);
    },
    // Optimistic update: update category in tree
    updateCategoryInTree(state, action) {
      const { id, updates } = action.payload;
      const updateInTree = (nodes: ICategory[]): boolean => {
        for (const node of nodes) {
          if (node._id === id) {
            Object.assign(node, updates);
            return true;
          }
          if (node.children && updateInTree(node.children)) return true;
        }
        return false;
      };
      updateInTree(state.categoryTree);
    },
  },
  extraReducers: (builder) => {
    // Get All Categories (flat list)
    builder
      .addCase(getAllCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.data;
        state.pagination = action.payload.pagination ?? null;
      })
      .addCase(getAllCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get Category By ID
    builder
      .addCase(getCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCategoryById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload.data;
      })
      .addCase(getCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // NEW: Get Category Tree
    builder
      .addCase(getCategoryTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCategoryTree.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryTree = action.payload.data;
      })
      .addCase(getCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // NEW: Create Category
    builder
      .addCase(createCategory.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.submitting = false;
        // Add to flat list
        state.categories.unshift(action.payload.data);
        // Add to tree structure
        const newCategory = { ...action.payload.data, children: [] };
        if (!newCategory.parent_id) {
          state.categoryTree.push(newCategory);
        } else {
          const addToParent = (nodes: ICategory[]): boolean => {
            for (const node of nodes) {
              if (node._id === newCategory.parent_id) {
                if (!node.children) node.children = [];
                node.children.push(newCategory);
                return true;
              }
              if (node.children && addToParent(node.children)) return true;
            }
            return false;
          };
          addToParent(state.categoryTree);
        }
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // NEW: Update Category
    builder
      .addCase(updateCategory.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.submitting = false;
        // Update in flat list
        const index = state.categories.findIndex(
          (c) => c._id === action.payload.data._id,
        );
        if (index !== -1) {
          state.categories[index] = action.payload.data;
        }
        // Update selected if it's the same
        if (state.selected?._id === action.payload.data._id) {
          state.selected = action.payload.data;
        }
        // Update in tree (handled by optimistic update or refresh)
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // NEW: Delete Category
    builder
      .addCase(deleteCategory.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.submitting = false;
        const deletedId = action.meta.arg;
        // Remove from flat list
        state.categories = state.categories.filter((c) => c._id !== deletedId);
        // Remove from tree
        const removeFromTree = (nodes: ICategory[]): ICategory[] => {
          return nodes.filter((node) => {
            if (node._id === deletedId) return false;
            if (node.children) {
              node.children = removeFromTree(node.children);
            }
            return true;
          });
        };
        state.categoryTree = removeFromTree(state.categoryTree);
        // Clear selected if deleted
        if (state.selected?._id === deletedId) {
          state.selected = null;
        }
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
    // ── Public: Get All Categories (flat list) ─────────────────
    builder
      .addCase(getPublicAllCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicAllCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.data;
        state.pagination = action.payload.pagination ?? null;
      })
      .addCase(getPublicAllCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── Public: Get Category By ID ─────────────────────────────
    builder
      .addCase(getPublicCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicCategoryById.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload.data;
      })
      .addCase(getPublicCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── Public: Get Category Tree ──────────────────────────────
    builder
      .addCase(getPublicCategoryTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicCategoryTree.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryTree = action.payload.data;
      })
      .addCase(getPublicCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── Public: Get Category Tree By Root ─────────────────────
    builder
      .addCase(getPublicCategoryTreeByRoot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublicCategoryTreeByRoot.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryTree = action.payload.data;
      })
      .addCase(getPublicCategoryTreeByRoot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// ── Exports ─────────────────────────────────────────────────────

export const {
  clearCategoryError,
  clearSelectedCategory,
  addCategoryToTree,
  removeCategoryFromTree,
  updateCategoryInTree,
} = categorySlice.actions;

export default categorySlice.reducer;

// ── Selectors ───────────────────────────────────────────────────

export const selectCategories = (s: RootState) => s.category.categories;
export const selectCategoryTree = (s: RootState) => s.category.categoryTree;
export const selectSelectedCategory = (s: RootState) => s.category.selected;
export const selectCategoryPagination = (s: RootState) => s.category.pagination;
export const selectCategoryLoading = (s: RootState) => s.category.loading;
export const selectCategorySubmitting = (s: RootState) => s.category.submitting;
export const selectCategoryError = (s: RootState) => s.category.error;
