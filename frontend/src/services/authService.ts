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
