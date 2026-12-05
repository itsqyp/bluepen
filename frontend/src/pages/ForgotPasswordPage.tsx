import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

import {
  Mail,
  ArrowLeft,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { motion } from "framer-motion";

import Bubble from "../components/Bubble";
import { forgotPassword } from "../services/authService";

type ForgotPasswordFormData = {
  email: string;
};

function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setApiError("");

    try {
      await forgotPassword({
        email: data.email.trim().toLowerCase(),
      });

      setSubmitted(true);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Unable to process your request. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050817] px-4 py-10">
      <Bubble />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-indigo-300/20 bg-white/[0.07] p-8 shadow-[0_0_60px_rgba(99,102,241,0.18)] backdrop-blur-xl"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <Sparkles size={28} />
          </div>

          <h1 className="text-3xl font-bold text-white">Forgot Password?</h1>

          <p className="mt-3 text-sm leading-6 text-indigo-100/60">
            No worries! Enter your email address and we'll help you reset your
            password.
          </p>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="mb-5 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15">
                <CheckCircle2 size={36} className="text-green-400" />
              </div>
            </div>

            <h2 className="text-xl font-semibold text-white">
              Request received!
            </h2>

            <p className="mt-3 text-sm leading-6 text-indigo-100/60">
              If an account with that email exists, a password-reset link will
              be sent to your inbox. Please also check your spam folder.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-indigo-100/80">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-indigo-300/20 bg-black/20 px-4 py-3 transition focus-within:border-indigo-400">
                <Mail size={18} className="text-indigo-300" />

                <input
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  disabled={isLoading}
                  className="w-full bg-transparent text-white outline-none placeholder:text-indigo-100/30 disabled:opacity-50"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email",
                    },
                  })}
                />
              </div>

              {errors.email && (
                <p className="mt-2 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {apiError && (
              <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3">
                <p className="text-sm text-red-300">{apiError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  Sending...
                  <Loader2 size={17} className="animate-spin" />
                </>
              ) : (
                <>
                  Send Reset Link
                  <Send size={17} />
                </>
              )}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm text-indigo-200/70 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      </motion.div>
    </div>
  );
}

export default ForgotPasswordPage;
