import { createContext } from "react";

import type { LoginRequest, User } from "../types/auth";

export type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  loginUser: (credentials: LoginRequest) => Promise<void>;
  logoutUser: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
