import { useState } from "react";

import { Link } from "react-router-dom";

import Bubble from "../components/Bubble";

import AuthCard from "../components/auth/AuthCard";
import AuthHeader from "../components/auth/AuthHeader";
import CreateAccountForm from "../components/auth/CreateAccountForm";

import type { CreateAccountFormData } from "../components/auth/CreateAccountForm";

import { register } from "../services/authService";

import { ApiError } from "../services/api";

function CreateAccountPage() {
  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [isRegistered, setIsRegistered] = useState(false);

  const onSubmit = async (data: CreateAccountFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await register({
        username: data.username,
        email: data.email,
        password: data.password,
      });

      setIsRegistered(true);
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
      <Bubble />

      <div className="relative z-10 w-full max-w-md">
        <AuthCard>
          {!isRegistered ? (
            <>
              <AuthHeader
                title="Create Account"
                description="Start organizing your life with Bluepen."
              />

              <CreateAccountForm
                onSubmit={onSubmit}
                isLoading={isLoading}
                error={error}
              />
            </>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_45px_rgba(139,92,246,0.5)]">
                <span className="text-3xl text-white">✓</span>
              </div>

              <h1 className="text-2xl font-bold text-white mb-3">
                Account Created!
              </h1>

              <p className="text-indigo-200/70 text-sm mb-8">
                Your Bluepen account has been created successfully. You can now
                sign in.
              </p>

              <Link
                to="/login"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-semibold shadow-[0_0_28px_rgba(139,92,246,0.35)] hover:shadow-[0_0_45px_rgba(192,132,252,0.5)] transition duration-300"
              >
                Go to Sign In
              </Link>
            </div>
          )}
        </AuthCard>

        <p className="text-center text-indigo-200/40 text-xs mt-6">
          © 2026 Bluepen. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default CreateAccountPage;
