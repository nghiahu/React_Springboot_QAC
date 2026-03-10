import api from "../services/api";

export const sendOtp = async (email: string) => {
  const res = await api.post('/otp/send-otp', { email });
  return res.data;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export const verifyOtp = async (req: VerifyOtpRequest) => {
  const res = await api.post('/otp/verify-otp', req);
  return res.data; // expects reset token in data
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export const resetPassword = async (req: ResetPasswordRequest) => {
  const res = await api.post('/auth/forgot-password/reset', req);
  return res.data;
}
