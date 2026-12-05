type AuthCardProps = {
  children: React.ReactNode;
};

function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="relative bg-[#090b24]/80 backdrop-blur-xl border border-indigo-300/25 rounded-3xl p-8 sm:p-10 shadow-[0_0_70px_rgba(99,102,241,0.25),0_0_120px_rgba(147,51,234,0.12)]">
      {/* Gradient overlay */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-400/[0.08] via-transparent to-purple-500/[0.10] pointer-events-none" />

      {/* Top glowing border */}
      <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-violet-300/80 to-transparent" />

      {/* Card content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default AuthCard;
