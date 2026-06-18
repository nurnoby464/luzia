import { IPagination } from "./global";


export interface VendorResponse {
  success: boolean;
  message: string;
  data: Vendor[];
  pagination: IPagination;
}

// export interface IPagination {
//   total: number;
//   page: number;
//   limit: number;
//   totalPages: number;
//   hasNext: boolean;
//   hasPrev: boolean;
// }
export interface VendorFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
}
export type VendorUpdatePayload = Partial<VendorFormData> & {
  is_active?: boolean;
  _id: string;
};

export interface Vendor {
  _id: string;
  company_id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  total_payable: number;
  total_paid: number;
  due: number;
  is_active: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  vendor_code: string;
  __v: number;
}

export interface VendorState {
  vendor: Vendor[];
  loading: boolean;
  submitting: boolean;
  pagination?: IPagination | null;
  error: string | null;
}
export interface VendorQuery {
  search?: string;
  page?: number;
  limit?: number;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}
