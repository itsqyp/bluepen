import { useState } from "react";

import { Eye, EyeOff, Lock } from "lucide-react";

import type { UseFormRegisterReturn } from "react-hook-form";

type PasswordInputProps = {
  registration: UseFormRegisterReturn;
  error?: string;
  label?: string;
  placeholder?: string;
};

function PasswordInput({
  registration,
  error,
  label = "Password",
  placeholder = "Enter your password",
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label className="block text-sm font-medium text-indigo-100 mb-2">
        {label}
      </label>

      <div className="relative">
        <Lock
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-300"
        />

        <input
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={
            label === "Confirm Password" ? "new-password" : "current-password"
          }
          {...registration}
          className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#141431]/80 border border-indigo-300/20 text-white placeholder-indigo-200/40 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition duration-300"
        />

        <button
          type="button"
          onClick={() => setShowPassword((previous) => !previous)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-violet-300 hover:text-white transition"
        >
          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>

      {error && <p className="text-red-300 text-xs mt-2">{error}</p>}
    </div>
  );
}

export default PasswordInput;
