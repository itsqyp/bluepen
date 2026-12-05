import { apiRequest } from "./api";

import type {
  LoginRequest,
  TokenResponse,
  User,
  RegisterRequest,
  RegisterResponse,
} from "../types/auth";

const AUTH_ENDPOINT = "/api/v1/auth";

export async function login(credentials: LoginRequest): Promise<TokenResponse> {
  return apiRequest<TokenResponse>(`${AUTH_ENDPOINT}/login`, {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>(`${AUTH_ENDPOINT}/me`);
}

export function logout(): void {
  localStorage.removeItem("access_token");
}

export async function register(
  data: RegisterRequest,
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>(`${AUTH_ENDPOINT}/register`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ---------------------------------------------------------
// Password Reset
// ---------------------------------------------------------

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export async function forgotPassword(
  data: ForgotPasswordRequest,
): Promise<ForgotPasswordResponse> {
  return apiRequest<ForgotPasswordResponse>(
    `${AUTH_ENDPOINT}/forgot-password`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function resetPassword(
  data: ResetPasswordRequest,
): Promise<ResetPasswordResponse> {
  return apiRequest<ResetPasswordResponse>(`${AUTH_ENDPOINT}/reset-password`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
