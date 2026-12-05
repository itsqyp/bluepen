import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface DashboardButtonProps {
  label: string;
  icon: LucideIcon;
  isActive: boolean;
  onClick: () => void;
}

function DashboardButton({
  label,
  icon: Icon,
  isActive,
  onClick,
}: DashboardButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.07, y: -4 }}
      whileTap={{ scale: 0.96 }}
      aria-pressed={isActive}
      className={`group flex min-w-[145px] items-center gap-3 rounded-2xl border px-5 py-4 backdrop-blur-xl transition-all duration-300 ${
        isActive
          ? "border-purple-400/60 bg-purple-500/20 shadow-[0_0_30px_rgba(139,92,246,0.25)]"
          : "border-indigo-300/15 bg-[#090b24]/75 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:border-purple-400/40 hover:bg-purple-500/10 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]"
      }`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
          isActive
            ? "bg-purple-500/25 text-purple-200"
            : "bg-indigo-500/10 text-indigo-300 group-hover:bg-purple-500/20 group-hover:text-purple-200"
        }`}
      >
        <Icon size={21} />
      </div>

      <span className="text-sm font-medium tracking-wide text-indigo-100">
        {label}
      </span>
    </motion.button>
  );
}

export default DashboardButton;
