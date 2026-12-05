import { motion } from "framer-motion";
import { CheckCircle2, Plus } from "lucide-react";

interface TaskEmptyStateProps {
  onAddTask: () => void;
  message?: string;
}

function TaskEmptyState({
  onAddTask,
  message = "Nothing here right now. Enjoy the breathing room!",
}: TaskEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-300/15 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-500/10">
        <CheckCircle2 className="h-7 w-7 text-purple-300" />
      </div>

      <h3 className="text-base font-medium text-indigo-100">All clear!</h3>

      <p className="mt-2 max-w-xs text-sm leading-6 text-indigo-200/50">
        {message}
      </p>

      <button
        type="button"
        onClick={onAddTask}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-600/90 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-purple-500"
      >
        <Plus size={17} />
        Add a task
      </button>
    </motion.div>
  );
}

export default TaskEmptyState;
