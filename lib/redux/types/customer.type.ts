// customer.type.ts
import { IPagination } from "./global";

export interface CustomerAddress {
  _id: string;
  label: "home" | "office" | string;
  district: string;
  area: string;
  zip: string;
  isDefault: boolean;
}

export interface ICustomer {
  _id: string;
  companyId: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string | null;
  addresses: CustomerAddress[];
  image: string | null;
  gender: "male" | "female" | "other" | null;
  dob?: string | null;
  totalPurchased: number;
  totalPaid: number;
  due: number;
  credit: number;
  tags: string[];
  lastPurchasedAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface CreateCustomerPayload {
  name: string;
  phone: string;
  email?: string;
  image?: string | null;
  gender?: "male" | "female" | "other";
  dob?: string;
  addresses?: Omit<CustomerAddress, "_id">[];
}

export interface UpdateCustomerPayload {
  name?: string;
  phone?: string;
  email?: string | null;
  image?: string | null;
  gender?: "male" | "female" | "other" | null;
  dob?: string | null;
  addresses?: Omit<CustomerAddress, "_id">[];
  isActive?: boolean;
  tags?: string[];
}

export interface IAllCustomerQuery {
  page?: number;
  limit?: number;
  is_active?: boolean;
  sort_by?: "name" | "createdAt" | "totalPurchased" | "due" | "lastPurchasedAt";
  sort_order?: "asc" | "desc";
  search?: string;
  due_greater_than?: number;
  due?:number;
  due_less_than?: number;
}

export interface CustomerState {
  customers: ICustomer[];
  selected: ICustomer | null;
  pagination: IPagination | null;
  loading: boolean;
  submitting: boolean;
  fetching: boolean;
  error: string | null;
}