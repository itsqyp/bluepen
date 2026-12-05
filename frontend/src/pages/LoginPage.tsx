import Bubble from "../components/Bubble";

import AuthCard from "../components/auth/AuthCard";
import AuthHeader from "../components/auth/AuthHeader";
import LoginForm from "../components/auth/LoginForm";

import type { LoginFormData } from "../components/auth/LoginForm";

function LoginPage() {
  const onSubmit = (data: LoginFormData) => {
    // Temporary handler.
    console.log("Login submitted:", {
      email: data.email,
    });

    alert("Login form submitted successfully!");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#030513] flex items-center justify-center px-5 py-10">
      {/* Galaxy background */}
      <Bubble />

      {/* Login card container */}
      <div className="relative z-10 w-full max-w-md">
        <AuthCard>
          {/* Logo and heading */}
          <AuthHeader />

          {/* Login form */}
          <LoginForm onSubmit={onSubmit} />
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
