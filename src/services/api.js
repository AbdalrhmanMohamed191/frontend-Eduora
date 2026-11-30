
import axios from "axios";

// ========================================
// API CONFIGURATION
// ========================================

const IS_PRODUCTION =
  import.meta.env.VITE_IS_PRODUCTION === "true";

const RAW_API_URL = IS_PRODUCTION
  ? import.meta.env.VITE_PRODUCTION_API_URL
  : import.meta.env.VITE_LOCAL_API_URL ||
    "http://localhost:5000/api/v1";

if (!RAW_API_URL) {
  throw new Error("API URL is not configured.");
}

// Normalize API URL
const normalizeApiUrl = (url) => {
  let normalizedUrl = url.trim().replace(/\/+$/, "");

  if (!normalizedUrl.endsWith("/api/v1")) {
    normalizedUrl += "/api/v1";
  }

  return normalizedUrl;
};

const API_URL = normalizeApiUrl(RAW_API_URL);

// console.log("========== EDUORA API CONFIG ==========");
// console.log("IS PRODUCTION:", IS_PRODUCTION);
// console.log("API URL:", API_URL);
// console.log("=======================================");

// ========================================
// MAIN API INSTANCE
// ========================================

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 120000,
});

// ========================================
// REFRESH TOKEN CLIENT
// ========================================

const refreshClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

// ========================================
// REQUEST INTERCEPTOR
// ========================================

api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");

    config.headers = config.headers || {};

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    console.error("========== API ERROR ==========", {
      url: originalRequest?.url,
      baseURL: originalRequest?.baseURL,
      method: originalRequest?.method,
      status: error.response?.status,
      message: error.message,
      response: error.response?.data,
    });

    if (!originalRequest || !error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;
    const requestUrl = originalRequest.url || "";

    const isAuthRequest = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
      "/auth/forgot-password",
      "/auth/reset-password",
    ].some((url) => requestUrl.includes(url));

    if (
      status !== 401 ||
      originalRequest._retry ||
      isAuthRequest
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post("/auth/refresh")
          .then((response) => {
            const newAccessToken =
              response.data?.data?.accessToken;

            if (!newAccessToken) {
              throw new Error(
                "Refresh endpoint did not return an access token."
              );
            }

            localStorage.setItem(
              "accessToken",
              newAccessToken
            );

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers =
        originalRequest.headers || {};

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      console.error("TOKEN REFRESH FAILED:", {
        message:
          refreshError.response?.data?.message ||
          refreshError.message,
        status: refreshError.response?.status,
      });

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }

      return Promise.reject(refreshError);
    }
  }
);

export default api;
