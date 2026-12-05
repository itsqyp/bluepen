import { apiRequest } from "./api";

import type { LoginRequest, TokenResponse, User } from "../types/auth";

const AUTH_ENDPOINT = "/api/v1/auth";

export async function login(credentials: LoginRequest): Promise<TokenResponse> {
  const response = await apiRequest<TokenResponse>(`${AUTH_ENDPOINT}/login`, {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  // Store the JWT for subsequent authenticated requests.
  localStorage.setItem("access_token", response.access_token);

  return response;
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>(`${AUTH_ENDPOINT}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
}

export function logout(): void {
  localStorage.removeItem("access_token");
}
