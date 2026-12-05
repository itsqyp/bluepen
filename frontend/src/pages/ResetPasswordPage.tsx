import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  LockKeyhole,
  Mail,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { resetPassword } from "../services/authService";

interface ResetPasswordForm {
  newPassword: string;
  confirmPassword: string;
}

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordForm>();

  const newPassword = watch("newPassword");

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) {
      setApiError("This password reset link is invalid.");
      return;
    }

    setIsLoading(true);
    setApiError("");

    try {
      await resetPassword({
        token,
        new_password: data.newPassword,
      });

      setIsSuccess(true);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Unable to reset your password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b1a] px-4 py-12 text-white">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="absolute left-1/4 top-1/4 h-2 w-2 rounded-full bg-white/40" />
        <div className="absolute right-1/4 top-1/3 h-1.5 w-1.5 rounded-full bg-purple-300/60" />
        <div className="absolute bottom-1/4 left-1/3 h-1.5 w-1.5 rounded-full bg-blue-300/60" />
        <div className="absolute bottom-1/3 right-1/3 h-2 w-2 rounded-full bg-white/30" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/10">
            <Sparkles className="h-7 w-7 text-purple-300" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Blue<span className="text-purple-400">Pen</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Your personal productivity space
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-purple-950/20 backdrop-blur-xl">
          {/* Success state */}
          {isSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle2 className="h-9 w-9 text-green-400" />
              </div>

              <h2 className="text-2xl font-semibold">Password updated!</h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Your password has been successfully changed. You can now log in
                to BluePen using your new password.
              </p>

              <Link
                to="/login"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium transition hover:bg-purple-500"
              >
                Continue to Login
                <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            </motion.div>
          ) : !token ? (
            /* Missing token state */
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                <AlertCircle className="h-9 w-9 text-red-400" />
              </div>

              <h2 className="text-2xl font-semibold">Invalid reset link</h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                This password reset link is missing its token. Please request a
                new password reset link.
              </p>

              <Link
                to="/forgot-password"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium transition hover:bg-purple-500"
              >
                <Mail className="h-4 w-4" />
                Request a New Link
              </Link>
            </div>
          ) : (
            /* Reset password form */
            <>
              <div className="mb-7 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/10">
                  <LockKeyhole className="h-8 w-8 text-purple-300" />
                </div>

                <h2 className="text-2xl font-semibold">
                  Create a new password
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Choose a strong password for your BluePen account.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* New password */}
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    New password
                  </label>

                  <input
                    id="newPassword"
                    type="password"
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    {...register("newPassword", {
                      required: "Please enter a new password.",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters.",
                      },
                      maxLength: {
                        value: 128,
                        message: "Password cannot exceed 128 characters.",
                      },
                    })}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20"
                  />

                  {errors.newPassword && (
                    <p className="mt-2 text-xs text-red-400">
                      {errors.newPassword.message}
                    </p>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Confirm new password
                  </label>

                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your new password"
                    autoComplete="new-password"
                    {...register("confirmPassword", {
                      required: "Please confirm your password.",
                      validate: (value) =>
                        value === newPassword || "Passwords do not match.",
                    })}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/60 focus:ring-2 focus:ring-purple-500/20"
                  />

                  {errors.confirmPassword && (
                    <p className="mt-2 text-xs text-red-400">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                {/* Password requirements */}
                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-xs text-slate-400">
                    Password requirements:
                  </p>

                  <ul className="mt-2 space-y-1 text-xs text-slate-500">
                    <li>• At least 8 characters</li>
                    <li>• No more than 128 characters</li>
                    <li>• Both password fields must match</li>
                  </ul>
                </div>

                {/* API error */}
                {apiError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

                    <p className="text-sm text-red-300">{apiError}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Back to login */}
        {!isSuccess && (
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </Link>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} BluePen. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}

export default ResetPasswordPage;
