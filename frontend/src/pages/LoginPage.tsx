import Bubble from "../components/Bubble";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from "lucide-react";

type LoginFormData = {
  email: string;
  password: string;
};

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = (data: LoginFormData) => {
    console.log("Login details:", data);
    alert("Login form submitted successfully!");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#030513] flex items-center justify-center px-5 py-10">
      {/* Galaxy background */}
      <Bubble />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="relative bg-[#090b24]/80 backdrop-blur-xl border border-indigo-300/25 rounded-3xl p-8 sm:p-10 shadow-[0_0_70px_rgba(99,102,241,0.25),0_0_120px_rgba(147,51,234,0.12)]">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-400/[0.08] via-transparent to-purple-500/[0.10] pointer-events-none" />

          <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-violet-300/80 to-transparent" />

          {/* Logo */}
          <div className="relative flex justify-center mb-7">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_45px_rgba(139,92,246,0.5)]">
              <Sparkles size={29} className="text-white" />
            </div>
          </div>

          {/* Heading */}
          <div className="relative text-center mb-8">
<<<<<<< HEAD
            <h1 className="text-3xl font-bold text-white mb-3">Welcome Back</h1>
=======
            <h1 className="text-3xl font-bold text-white mb-3">
              Welcome 
            </h1>
>>>>>>> 51fa1f033a1a2564c969eef2b3b70714db7c04cb
            <p className="text-indigo-200/70 text-sm">
              Sign in to continue your journey with Bluepen.
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="relative space-y-5"
          >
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
                <p className="text-red-300 text-xs mt-2">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-indigo-100 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-300"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#141431]/80 border border-indigo-300/20 text-white placeholder-indigo-200/40 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition duration-300"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-violet-300 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-300 text-xs mt-2">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Forgot password */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-violet-300 hover:text-fuchsia-200 transition"
              >
                Forgot password?
              </Link>
            </div>

            {/* Sign in */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-semibold shadow-[0_0_28px_rgba(139,92,246,0.35)] hover:shadow-[0_0_45px_rgba(192,132,252,0.5)] hover:scale-[1.02] transition duration-300"
            >
              Sign In
              <ArrowRight size={19} />
            </button>
          </form>

          {/* Sign up */}
          <div className="relative text-center mt-8">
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
        </div>

        {/* Footer */}
        <p className="text-center text-indigo-200/40 text-xs mt-6">
          © 2026 Bluepen. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
