type AuthHeaderProps = {
  title?: string;
  description?: string;
};

function AuthHeader({
  title = "Welcome",
  description = "Sign in to continue your journey with Bluepen.",
}: AuthHeaderProps) {
  return (
    <>
      <div className="flex justify-center mb-7">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_45px_rgba(139,92,246,0.5)] overflow-hidden">
          <img
            src="/frontend/public/pen.png"
            alt="BluePen"
            className="w-10 h-10 object-contain"
          />
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-3">{title}</h1>

        <p className="text-indigo-200/70 text-sm">{description}</p>
      </div>
    </>
  );
}

export default AuthHeader;
