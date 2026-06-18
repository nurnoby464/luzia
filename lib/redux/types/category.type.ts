// types/category.type.ts

// ── Request types ────────────────────────────────────────────────

export interface CreateCategoryPayload {
  name: string;
  parent_id?: string | null;
  image?: string | null;
  is_active?: boolean;
}

export interface UpdateCategoryPayload {
  name?: string;
  image?: string | null;
  is_active?: boolean;
}

export interface CategoryQuery {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
  parent_id?: string | null;
  depth?: number;
}

// ── Response types ───────────────────────────────────────────────

// types/category.type.ts

export interface ICategory {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  parent_id: string | null;
  parentId?: string | null;
  parentName?: string | null;
  path?: string | string[];
  depth: number;
  image: string | null;
  is_active?: boolean;
  company_id?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  children?: ICategory[];
  fullPath: string;  // Add this
  ancestors?: Array<{ _id: string; name: string; depth: number }>; // Add this
  hasChildren?: boolean; // Add this
}

export interface CategoryPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface CategoryListResponse {
  success: boolean;
  message: string;
  data: ICategory[];
  pagination: CategoryPagination;
}

export interface CategoryDetailResponse {
  success: boolean;
  message: string;
  data: ICategory;
}

export interface CategoryTreeResponse {
  success: boolean;
  message: string;
  data: ICategory[];
}

// ── Redux state ──────────────────────────────────────────────────

export interface CategoryState {
  categories: ICategory[]; // Flat list
  categoryTree: ICategory[]; // Nested tree structure
  selected: ICategory | null;
  pagination: CategoryPagination | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}