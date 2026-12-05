import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Bubble from "../components/Bubble";

import AuthCard from "../components/auth/AuthCard";
import AuthHeader from "../components/auth/AuthHeader";
import LoginForm from "../components/auth/LoginForm";

import type { LoginFormData } from "../components/auth/LoginForm";

import { login } from "../services/authService";
import { ApiError } from "../services/api";

function LoginPage() {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await login({
        identifier: data.email,
        password: data.password,
      });

      // Login successful.
      navigate("/home", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#030513] flex items-center justify-center px-5 py-10">
      {/* Galaxy background */}
      <Bubble />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md">
        <AuthCard>
          <AuthHeader />

          <LoginForm onSubmit={onSubmit} isLoading={isLoading} error={error} />
        </AuthCard>

        {/* Footer */}
        <p className="text-center text-indigo-200/40 text-xs mt-6">
          © 2026 Bluepen. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
