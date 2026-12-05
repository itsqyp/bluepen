import { useCallback, useEffect, useState } from "react";

import type { ReactNode } from "react";

import { login, getCurrentUser, logout } from "../services/authService";

import { AuthContext } from "./aAuthContext";

import type { AuthContextType } from "./aAuthContext";
import type { LoginRequest, User } from "../types/auth";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verify an existing session when the application starts.
  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      const token = localStorage.getItem("access_token");

      if (!token) {
        if (isMounted) {
          setIsLoading(false);
        }

        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        logout();

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  // Login.
  const loginUser = useCallback(async (credentials: LoginRequest) => {
    const tokenResponse = await login(credentials);

    localStorage.setItem("access_token", tokenResponse.access_token);

    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);
    } catch (error) {
      logout();
      setUser(null);
      throw error;
    }
  }, []);

  // Logout.
  const logoutUser = useCallback(() => {
    logout();
    setUser(null);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    loginUser,
    logoutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
