// types/user.ts

export type IRole =
  | "super_admin"
  | "admin"
  | "account"
  | "site_management"
  | "inventory"
  | "sales"
  | "report"
  | "customer";

export type IProfileType = "Customer" | "Staff" | null;

// ─── Address (customer only) ──────────────────────────
export interface IAddress {
  _id: string;
  label: string;
  // division: string;
  district: string;
  area: string;
  zip: string;
  isDefault: boolean;
}

// ─── Base (shared by all roles) ───────────────────────
interface IUserBase {
  _id: string;
  role: IRole;
  company_id: string | null;
  is_active: boolean;
  email_verified: boolean;
  name: string | null;
  email: string | null;
  phone: string | null;
  image: string | null;
  profileId: string | null;
  profileType: IProfileType;
  is_profile_complete?: boolean;
}

// ─── Super Admin ──────────────────────────────────────
export interface ISuperAdminUser extends IUserBase {
  role: "super_admin";
  company_id: null;
  profileId: null;
  profileType: null;
}

// ─── Customer ─────────────────────────────────────────
export interface ICustomerUser extends IUserBase {
  role: "customer";
  profileType: "Customer";
  is_profile_complete: boolean;
  dob: string | null;
  gender: string | null;
  addresses: IAddress[];
}

// ─── Staff ────────────────────────────────────────────
export interface IStaffUser extends IUserBase {
  role: Exclude<IRole, "super_admin" | "customer">;
  profileType: "Staff";
  is_profile_complete: boolean;
  address: string | null;
  designation: string | null;
  department: string | null;
  joining_date: string | null;
}

// ─── Union (use this everywhere) ──────────────────────
export type IUser = ISuperAdminUser | ICustomerUser | IStaffUser;

export interface LoginResponse {
  success: true;
  message: string;
  data: {
    user: IUser;
    accessToken: string;
  };
}

export interface RegisterResponse {
  success: true;
  message: string;
  data: {
    user: IUser;
    accessToken: string;
  };
}

export interface RefreshResponse {
  success: true;
  data: {
    user: IUser;
    accessToken: string;
  };
}

export interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  loading: boolean;
  error: string | null;
  sessions: Session[]; // ← add
  sessionError: boolean;
  registerSuccess: boolean;
  company: CompanyInfo | null;
}
export interface LoginPayload {
  email: string;
  password: string;
}
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: IRole;
}

export interface Session {
  sessionId: string;
  user_agent: string;
  userId: string;
  ip: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionLimitError {
  status: number;
  isSessionLimit: true;
  requiresSessionCleanup: true;
  message: string;
  sessions: Session[];
}

export interface SessionLimitPayload {
  isSessionLimit: true;
  requiresSessionCleanup: true;
  message: string;
  sessions: Session[];
}
export interface ICompanySocialMedia {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  tiktok?: string;
  linkedin?: string;
  whatsapp?: string;
  pinterest?: string;
  website?: string;
}
export interface CompanyInfo {
  _id: string;
  company_name: string;
  company_email: string;
  phone: string;
  address: string;
  social_media?: ICompanySocialMedia;
  logo?: string;

  domain?: string;
  subdomain?: string;

  status: "active" | "inactive" | "suspended";

  admin_id: string | null;

  createdBy: string;

  createdAt: string;
  updatedAt: string;

  __v?: number;
}

export interface UpdateCompanyPayload {
  company_name?: string;
  phone?: string;
  address?: string;

  logo?: string | null;

  domain?: string | null;

  subdomain?: string | null;

  status?: "active" | "inactive" | "suspended";
}
