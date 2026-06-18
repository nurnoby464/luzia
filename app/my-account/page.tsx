"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import {
  clearRegisterSuccess,
  login,
  register,
  selectRegisterSuccess,
  selectRole,
  selectSessionError,
  selectToken,
  selectUser,
} from "@/lib/redux/slices/authSlice";
import { selectAuthLoading } from "@/lib/redux/slices/authSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import LoginSuccessModal from "../components/LoginSuccessModal";
import SessionLimitModal from "../components/SessionLimitModal";
import RegisterSuccessModal from "../components/RegisterSuccessModal";

export default function MyAccountPage() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const user = useAppSelector(selectUser);
  const accessToken = useAppSelector(selectToken);
  const role = useAppSelector(selectRole);
  const sessionError = useAppSelector(selectSessionError);
  const [showModal, setShowModal] = useState(false);
  const [sessionDismissed, setSessionDismissed] = useState(false);
  const registerSuccess = useAppSelector(selectRegisterSuccess);

  // Toggle between login and register forms
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  useEffect(() => {
    setTimeout(() => setSessionDismissed(false), 0);
  }, [user]);

  const showSessionModal = !!user && !sessionDismissed;

  // login state
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // register state
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (user && accessToken) {
      setTimeout(() => setShowModal(true), 0);
    }
  }, [user, accessToken]);

  const handleLogin = async(e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(
      login({
        email: loginData.email,
        password: loginData.password,
      }),
    );
    if (login.fulfilled.match(result)) {
      setLoginData({ email: "", password: "" });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(
      register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      }),
    );

    if (register.fulfilled.match(result)) {
      setRegisterData((prev) => ({
        ...prev,
        name: "",
        email: "",
        password: "",
      }));
    }
  };

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-white pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-gray-100 rounded-full p-1 shadow-sm">
              <button
                onClick={() => setActiveTab("login")}
                className={`px-8 py-2.5 text-sm font-medium rounded-full transition-all duration-200 ${
                  activeTab === "login"
                    ? "bg-black text-white shadow-md"
                    : "text-gray-600 hover:text-black hover:bg-gray-200"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setActiveTab("register")}
                className={`px-8 py-2.5 text-sm font-medium rounded-full transition-all duration-200 ${
                  activeTab === "register"
                    ? "bg-black text-white shadow-md"
                    : "text-gray-600 hover:text-black hover:bg-gray-200"
                }`}
              >
                Create Account
              </button>
            </div>
          </div>

          {/* Forms Container */}
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            {/* Google Sign In - shown for both tabs */}
            <div className="px-8 pt-8 pb-4">
              <button className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm">
                <FcGoogle className="h-5 w-5" />
                Continue with Google
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white text-gray-500">or</span>
                </div>
              </div>
            </div>

            {/* Login Form */}
            <div
              className={`px-8 pb-8 transition-all duration-300 ${activeTab === "login" ? "block" : "hidden"}`}
            >
              <form onSubmit={handleLogin} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Email address <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    placeholder="you@example.com"
                    type="email"
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-medium text-gray-700">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <a
                      href="#"
                      className="text-xs text-gray-500 hover:text-black hover:underline transition-colors"
                    >
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      required
                      placeholder="Enter your password"
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({ ...loginData, password: e.target.value })
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white text-sm font-medium px-6 py-3 rounded-xl hover:bg-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md hover:shadow-lg"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    "Sign in"
                  )}
                </button>
              </form>
            </div>

            {/* Register Form */}
            <div
              className={`px-8 pb-8 transition-all duration-300 ${activeTab === "register" ? "block" : "hidden"}`}
            >
              <form onSubmit={handleRegister} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="John Doe"
                    value={registerData.name}
                    onChange={(e) =>
                      setRegisterData({ ...registerData, name: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Email address <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={registerData.email}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        email: e.target.value,
                      })
                    }
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      required
                      placeholder="Create a password"
                      type={showRegPassword ? "text" : "password"}
                      value={registerData.password}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          password: e.target.value,
                        })
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition-all pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showRegPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white text-sm font-medium px-6 py-3 rounded-xl hover:bg-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md hover:shadow-lg"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Creating account...
                    </span>
                  ) : (
                    "Create account"
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Additional info - only shown on login tab */}
          {activeTab === "login" && (
            <p className="text-center text-sm text-gray-500 mt-8">
              New to our store?{" "}
              <button
                onClick={() => setActiveTab("register")}
                className="text-black font-medium hover:underline underline-offset-4"
              >
                Create an account
              </button>
            </p>
          )}

          {activeTab === "register" && (
            <p className="text-center text-sm text-gray-500 mt-8">
              Already have an account?{" "}
              <button
                onClick={() => setActiveTab("login")}
                className="text-black font-medium hover:underline underline-offset-4"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </main>

      <LoginSuccessModal
        isOpen={showModal}
        userName={user?.name ?? ""}
        onClose={() => setShowModal(false)}
        redirectTo={role === "customer" ? "/" : "/dashboard"}
      />

      <SessionLimitModal
        isOpen={sessionError}
        onClose={() => {
          setSessionDismissed(true);
        }}
      />

      <RegisterSuccessModal
        isOpen={registerSuccess}
        onClose={() => {
          dispatch(clearRegisterSuccess());
          setActiveTab("login");
        }}
      />
    </>
  );
}
