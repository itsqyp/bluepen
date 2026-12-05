import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";

import type { Task, TaskStatus } from "../../types/task";
import { getSubtasks } from "../../services/taskService";

interface TaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onAddSubtask: (parentId: string) => void;
}

const priorityStyles = {
  low: "bg-slate-500/10 text-slate-300",
  medium: "bg-blue-500/10 text-blue-300",
  high: "bg-orange-500/10 text-orange-300",
  urgent: "bg-red-500/10 text-red-300",
};

const statusLabels: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function TaskItem({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onAddSubtask,
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [subtasks, setSubtasks] = useState<Task[]>([]);
  const [isLoadingSubtasks, setIsLoadingSubtasks] = useState(false);
  const [subtasksLoaded, setSubtasksLoaded] = useState(false);

  const loadSubtasks = async () => {
    if (subtasksLoaded) {
      setIsExpanded((previous) => !previous);
      return;
    }

    setIsExpanded(true);
    setIsLoadingSubtasks(true);

    try {
      const result = await getSubtasks(task.id);
      setSubtasks(result);
      setSubtasksLoaded(true);
    } catch (error) {
      console.error("Unable to load subtasks:", error);
    } finally {
      setIsLoadingSubtasks(false);
    }
  };

  const completed = task.status === "completed";

  return (
    <motion.div
      layout
      className="rounded-xl border border-indigo-300/10 bg-white/[0.025] transition hover:border-indigo-300/20"
    >
      <div className="flex items-start gap-3 p-4">
        <button
          type="button"
          onClick={() =>
            onStatusChange(task, completed ? "pending" : "completed")
          }
          aria-label={completed ? "Reopen task" : "Complete task"}
          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
            completed
              ? "border-green-400 bg-green-500/20 text-green-300"
              : "border-indigo-300/40 hover:border-purple-400"
          }`}
        >
          {completed && <span className="text-xs">✓</span>}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`break-words text-sm font-medium ${
                completed ? "text-indigo-200/40 line-through" : "text-indigo-50"
              }`}
            >
              {task.title}
            </h3>

            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
                priorityStyles[task.priority]
              }`}
            >
              {task.priority}
            </span>
          </div>

          {task.description && (
            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-indigo-200/50">
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-indigo-200/50">
            {task.due_date && (
              <span className="flex items-center gap-1.5">
                <CalendarDays size={13} />
                {task.due_date}
              </span>
            )}

            {task.due_time && (
              <span className="flex items-center gap-1.5">
                <Clock3 size={13} />
                {task.due_time.slice(0, 5)}
              </span>
            )}

            <span>{statusLabels[task.status]}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onAddSubtask(task.id)}
              className="inline-flex items-center gap-1 text-xs text-purple-300 transition hover:text-purple-200"
            >
              <Plus size={13} />
              Add subtask
            </button>

            <button
              type="button"
              onClick={loadSubtasks}
              className="inline-flex items-center gap-1 text-xs text-indigo-200/60 transition hover:text-white"
            >
              {isExpanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
              {isExpanded ? "Hide subtasks" : "View subtasks"}
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="rounded-lg p-2 text-indigo-200/40 transition hover:bg-purple-500/10 hover:text-purple-300"
          >
            <Edit3 size={15} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label="Delete task"
            className="rounded-lg p-2 text-indigo-200/40 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 border-t border-indigo-300/10 bg-black/10 p-3 pl-8">
              {isLoadingSubtasks ? (
                <p className="text-xs text-indigo-200/40">
                  Loading subtasks...
                </p>
              ) : subtasks.length > 0 ? (
                subtasks.map((subtask) => (
                  <TaskItem
                    key={subtask.id}
                    task={subtask}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    onAddSubtask={onAddSubtask}
                  />
                ))
              ) : (
                <p className="text-xs text-indigo-200/40">No subtasks yet.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default TaskItem;
