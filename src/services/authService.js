
import api from "./api";

// LOGIN
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  const result = response.data?.data || response.data;

  const accessToken =
    result.accessToken ||
    result.tokens?.accessToken;

  const refreshToken =
    result.refreshToken ||
    result.tokens?.refreshToken;

  const user =
    result.user ||
    result.account;

  if (!accessToken || !user) {
    throw new Error("Unexpected login response from server.");
  }

  localStorage.setItem("accessToken", accessToken);

  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }

  localStorage.setItem("user", JSON.stringify(user));

  return user;
};

// REGISTER
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// VERIFY EMAIL
export const verifyEmail = async (verificationData) => {
  const response = await api.post(
    "/auth/verify-email",
    verificationData
  );

  return response.data;
};

// RESEND VERIFICATION OTP
export const resendVerificationOtp = async (emailData) => {
  const response = await api.post(
    "/auth/resend-verification-otp",
    emailData
  );

  return response.data;
};

// FORGOT PASSWORD
export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email
  });

  return response.data;
};

// RESET PASSWORD
export const resetPassword = async (token, password) => {
  const response = await api.post(
    `/auth/reset-password/${token}`,
    { password }
  );

  return response.data;
};

// LOGOUT
export const logoutUser = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};
