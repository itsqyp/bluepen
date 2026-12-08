import { Mail, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

import PasswordInput from "./PasswordInput";

export type LoginFormData = {
  email: string;
  password: string;
};

type LoginFormProps = {
  onSubmit: (data: LoginFormData) => Promise<void>;
  isLoading: boolean;
  error: string | null;
};

function LoginForm({ onSubmit, isLoading, error }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
              autoComplete="username"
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
          registration={register("password", {
            required: "Password is required",
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters",
            },
          })}
          error={errors.password?.message}
        />

        {/* Forgot password */}
        {/* <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-violet-300 hover:text-fuchsia-200 transition"
          >
            Forgot password?
          </Link>
        </div> */}

        {/* API error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* Sign in */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-semibold shadow-[0_0_28px_rgba(139,92,246,0.35)] hover:shadow-[0_0_45px_rgba(192,132,252,0.5)] hover:scale-[1.02] transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isLoading ? "Signing in..." : "Sign In"}

          {!isLoading && <ArrowRight size={19} />}
        </button>
      </form>

      {/* Sign up */}
      <div className="text-center mt-8">
        <p className="text-sm text-indigo-200/60">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-violet-300 font-semibold hover:text-white transition"
          >
            Create account
          </Link>
        </p>
      </div>
    </>
  );
}

export default LoginForm;
