import { Sparkles } from "lucide-react";

function AuthHeader() {
  return (
    <>
      {/* Logo */}
      <div className="flex justify-center mb-7">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_45px_rgba(139,92,246,0.5)]">
          <Sparkles size={29} className="text-white" />
        </div>
      </div>

      {/* Heading */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-3">Welcome</h1>

        <p className="text-indigo-200/70 text-sm">
          Sign in to continue your journey with Bluepen.
        </p>
      </div>
    </>
  );
}

export default AuthHeader;
