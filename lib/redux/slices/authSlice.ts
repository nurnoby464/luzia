import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  AuthState,
  CompanyInfo,
  IRole,
  IUser,
  LoginPayload,
  LoginResponse,
  RefreshResponse,
  RegisterPayload,
  RegisterResponse,
  SessionLimitPayload,
  UpdateCompanyPayload,
} from "../types/auth.types";
import {
  deleteSessionAPI,
  getMeAPI,
  GetMyCompanyInfo,
  loginAPI,
  logoutAPI,
  refreshTokenAPI,
  registerAPI,
  UpdateMyCompanyAPI,
  updatePasswordAPI,
} from "../services/authService";
import { AppThunkConfig, RootState } from "../store";
import { handleApiError } from "../services/handleApiError";
import { toast } from "@/lib/healper/toast";
import { IGlobalApiResponse } from "../types/global";

export const login = createAsyncThunk<
  LoginResponse,
  LoginPayload,
  AppThunkConfig
>("auth/login", async (payload, thunkAPI) => {
  try {
    return await loginAPI(payload);
  } catch (err) {
    return handleApiError(err, thunkAPI);
  }
});

export const register = createAsyncThunk<
  RegisterResponse,
  RegisterPayload,
  AppThunkConfig
>("auth/register", async (payload, thunkAPI) => {
  try {
    return await registerAPI(payload);
  } catch (err) {
    return handleApiError(err, thunkAPI);
  }
});

export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      return await logoutAPI();
    } catch (err) {
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue("Logout failed");
    }
  },
);

export const refresh = createAsyncThunk<
  RefreshResponse,
  void,
  { rejectValue: string }
>("auth/refresh", async (_, { rejectWithValue }) => {
  try {
    return await refreshTokenAPI();
  } catch (err) {
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue("Session expired");
  }
});

export const deleteSession = createAsyncThunk<
  string, // returns the deleted sessionId
  { sessionId: string; userId: string }, // argument is sessionId
  { rejectValue: string }
>(
  "auth/deleteSession",
  async ({ sessionId, userId }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as RootState;
      await deleteSessionAPI(userId, sessionId);
      return sessionId;
    } catch (err) {
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue("Failed to remove session");
    }
  },
);

export const getMe = createAsyncThunk<LoginResponse, void, AppThunkConfig>(
  "auth/me",
  async (_, thunkAPI) => {
    try {
      return await getMeAPI(thunkAPI);
    } catch (error) {
      return handleApiError(error, thunkAPI, "Failed to load me");
    }
  },
);

export const getMyCompanyInfo = createAsyncThunk<
  IGlobalApiResponse<CompanyInfo>,
  void,
  AppThunkConfig
>("company/info", async (_, thunkAPI) => {
  try {
    return await GetMyCompanyInfo();
  } catch (error) {
    return handleApiError(error, thunkAPI, "failed to load");
  }
});

export const updateMyCompany = createAsyncThunk<
  IGlobalApiResponse<null>,
  UpdateCompanyPayload,
  AppThunkConfig
>("company/update", async (payload, thunkAPI) => {
  try {
    return await UpdateMyCompanyAPI(payload, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load me");
  }
});

export const updatePassword = createAsyncThunk<
  IGlobalApiResponse<null>,
  { newPassword: string; oldPassword: string },
  AppThunkConfig
>("auth/updatePassword", async ({ newPassword, oldPassword }, thunkAPI) => {
  try {
    return await updatePasswordAPI({ newPassword, oldPassword }, thunkAPI);
  } catch (error) {
    return handleApiError(error, thunkAPI, "Failed to load me");
  }
});

const getUserFromLocalStorage = (): IUser | null => {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("rupbaan_user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

// put near clearAuthStorage
const saveUserToStorage = (user: IUser) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("rupbaan_user", JSON.stringify(user));
  }
};

const getAccessTokenFromLocalStorage = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("rupbaan_accessToken");
  } catch {
    return null;
  }
};

// put this above initialState in authSlice.ts
const clearAuthStorage = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("rupbaan_user");
    localStorage.removeItem("rupbaan_accessToken");
  }
};

const initialState: AuthState = {
  user: getUserFromLocalStorage(), // no user logged in yet
  accessToken: getAccessTokenFromLocalStorage(), // no token yet
  loading: false, // not fetching anything
  error: null, // no error yet
  sessions: [], // ← add
  sessionError: false,
  registerSuccess: false,
  company: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuth(state) {
      state.user = null;
      state.accessToken = null;
      state.error = null;
      clearAuthStorage();
    },
    clearError(state) {
      state.error = null;
    },
    clearSessionError(state) {
      // ← add
      state.sessionError = false;
      state.sessions = [];
    },
    clearRegisterSuccess(state) {
      state.registerSuccess = false;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data.user;
        state.accessToken = action.payload.data.accessToken;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        if (
          typeof payload === "object" &&
          payload !== null &&
          "requiresSessionCleanup" in payload
        ) {
          const sessionPayload = payload as SessionLimitPayload;
          state.sessionError = true;
          state.sessions = sessionPayload.sessions;
        } else {
          state.error = action.payload as string;
        }
      });
    // Register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data.user;
        state.accessToken = action.payload.data.accessToken;
        state.registerSuccess = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    //logout
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.accessToken = null;
        state.loading = false;
        state.user = null;
        state.error = null;
        clearAuthStorage();
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // refresh
    builder
      .addCase(refresh.pending, (state) => {
        state.loading = true;
      })
      .addCase(refresh.fulfilled, (state, action) => {
        state.accessToken = action.payload.data.accessToken;
        state.loading = false;
        state.user = action.payload.data.user;
      })
      .addCase(refresh.rejected, (state) => {
        state.loading = false;
        state.user = null; // refresh failed → force logout
        state.accessToken = null;
        clearAuthStorage();
      });
    // update password
    builder
      .addCase(updatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error as string;
      });
    builder
      .addCase(getMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data.user;
        state.accessToken = action.payload.data.accessToken;
        // update localStorage
        saveUserToStorage(action.payload.data.user);
        localStorage.setItem(
          "rupbaan_accessToken",
          action.payload.data.accessToken,
        );
      })
      .addCase(getMe.rejected, (state) => {
        state.loading = false;
        // getMe failed = token invalid = force logout
        state.user = null;
        state.accessToken = null;
        clearAuthStorage();
      });

    builder
      .addCase(getMyCompanyInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyCompanyInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.company = action.payload.data;
      })
      .addCase(getMyCompanyInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error as string;
      });

    builder
      .addCase(updateMyCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMyCompany.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      
      })
      .addCase(updateMyCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error as string;
      });
  },
});

export const {
  resetAuth,
  clearError,
  clearSessionError,
  clearRegisterSuccess,
} = authSlice.actions;
export default authSlice.reducer;

export const selectRegisterSuccess = (s: RootState) => s.auth.registerSuccess;
export const selectSessions = (s: RootState) => s.auth.sessions;
export const selectSessionError = (s: RootState) => s.auth.sessionError;
export const selectUser = (s: RootState) => s.auth.user;
export const selectToken = (s: RootState) => s.auth.accessToken;
export const selectRole = (s: RootState) => s.auth.user?.role;
export const selectIsAdmin = (s: RootState) => s.auth.user?.role === "admin";
export const selectAuthLoading = (s: RootState) => s.auth.loading;
export const selectAuthError = (s: RootState) => s.auth.error;
export const selectCompany = (s: RootState) => s.auth.company;
export const selectCompanyLoading = (s: RootState) => s.auth.loading;

export const selectAdmin = (s: RootState): boolean => {
  const role = s.auth.user?.role;
  return role === "admin" || role === "super_admin";
};
export const selectSuperAdmin = (s: RootState): boolean => {
  const role = s.auth.user?.role;
  return role === "super_admin";
};

export const selectIsAuthenticated = (s: RootState): boolean => {
  return s.auth.user !== null && s.auth.accessToken !== null;
};

export const selectHasRole = (s: RootState, roles: IRole[]) => {
  const userRole = s.auth.user?.role;
  if (!userRole) return false;
  return roles.includes(userRole);
};
