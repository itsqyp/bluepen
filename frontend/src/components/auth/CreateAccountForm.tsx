import { User, Mail, ArrowRight } from "lucide-react";

import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import PasswordInput from "./PasswordInput";

export type CreateAccountFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type CreateAccountFormProps = {
  onSubmit: (data: CreateAccountFormData) => Promise<void>;
  isLoading: boolean;
  error: string | null;
};

function CreateAccountForm({
  onSubmit,
  isLoading,
  error,
}: CreateAccountFormProps) {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<CreateAccountFormData>();

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-indigo-100 mb-2">
            Username
          </label>

          <div className="relative">
            <User
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-300"
            />

            <input
              type="text"
              placeholder="Choose a username"
              autoComplete="username"
              {...register("username", {
                required: "Username is required",
                minLength: {
                  value: 3,
                  message: "Username must be at least 3 characters",
                },
                maxLength: {
                  value: 50,
                  message: "Username cannot exceed 50 characters",
                },
                pattern: {
                  value: /^[a-zA-Z0-9_.-]+$/,
                  message:
                    "Only letters, numbers, periods, underscores and hyphens are allowed",
                },
              })}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#141431]/80 border border-indigo-300/20 text-white placeholder-indigo-200/40 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition duration-300"
            />
          </div>

          {errors.username && (
            <p className="text-red-300 text-xs mt-2">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-indigo-100 mb-2">
            Email Address
          </label>

          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-300"
            />

            <input
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Please enter a valid email",
                },
              })}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#141431]/80 border border-indigo-300/20 text-white placeholder-indigo-200/40 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition duration-300"
            />
          </div>

          {errors.email && (
            <p className="text-red-300 text-xs mt-2">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          label="Password"
          placeholder="Create a password"
          registration={register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
            maxLength: {
              value: 128,
              message: "Password cannot exceed 128 characters",
            },
          })}
          error={errors.password?.message}
        />

        {/* Confirm Password */}
        <PasswordInput
          label="Confirm Password"
          placeholder="Confirm your password"
          registration={register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
          error={errors.confirmPassword?.message}
        />

        {/* API Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-semibold shadow-[0_0_28px_rgba(139,92,246,0.35)] hover:shadow-[0_0_45px_rgba(192,132,252,0.5)] hover:scale-[1.02] transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isLoading ? "Creating account..." : "Create Account"}

          {!isLoading && <ArrowRight size={19} />}
        </button>
      </form>

      {/* Login Link */}
      <div className="text-center mt-8">
        <p className="text-sm text-indigo-200/60">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-violet-300 font-semibold hover:text-white transition"
          >
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}

export default CreateAccountForm;
