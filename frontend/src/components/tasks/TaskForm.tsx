import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import type {
  Task,
  TaskCreateRequest,
  TaskPriority,
  TaskStatus,
} from "../../types/task";

interface TaskFormValues {
  title: string;
  description: string;
  due_date: string;
  due_time: string;
  priority: TaskPriority;
  status: TaskStatus;
}

interface TaskFormProps {
  isOpen: boolean;
  task?: Task | null;
  parentId?: string | null;
  onClose: () => void;
  onSubmit: (data: TaskCreateRequest) => Promise<void>;
}

function TaskForm({
  isOpen,
  task,
  parentId,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      due_date: "",
      due_time: "",
      priority: "medium",
      status: "pending",
    },
  });

  useEffect(() => {
    reset({
      title: task?.title ?? "",
      description: task?.description ?? "",
      due_date: task?.due_date ?? "",
      due_time: task?.due_time?.slice(0, 5) ?? "",
      priority: task?.priority ?? "medium",
      status: task?.status ?? "pending",
    });
  }, [task, isOpen, reset]);

  const submitForm = async (values: TaskFormValues) => {
    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim() || null,
      due_date: values.due_date || null,
      due_time: values.due_time || null,
      priority: values.priority,
      status: values.status,
      parent_id: task?.parent_id ?? parentId ?? null,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            className="my-auto w-full max-w-lg rounded-2xl border border-indigo-300/15 bg-[#090b24] p-6 shadow-[0_0_60px_rgba(99,102,241,0.15)]"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {task
                    ? "Edit task"
                    : parentId
                      ? "Add subtask"
                      : "Create a task"}
                </h2>

                <p className="mt-1 text-xs text-indigo-200/50">
                  Keep your plans organized.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close form"
                className="rounded-lg p-2 text-indigo-200/50 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-indigo-100">
                  Task title
                </label>

                <input
                  {...register("title", {
                    required: "Please enter a task title.",
                    maxLength: {
                      value: 255,
                      message: "Title cannot exceed 255 characters.",
                    },
                  })}
                  placeholder="What do you need to do?"
                  className="w-full rounded-xl border border-indigo-300/15 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-indigo-200/30 focus:border-purple-400/60"
                />

                {errors.title && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-indigo-100">
                  Description
                </label>

                <textarea
                  {...register("description")}
                  rows={3}
                  placeholder="Add some details..."
                  className="w-full resize-none rounded-xl border border-indigo-300/15 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-indigo-200/30 focus:border-purple-400/60"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-indigo-100">
                    Due date
                  </label>

                  <input
                    type="date"
                    {...register("due_date")}
                    className="w-full rounded-xl border border-indigo-300/15 bg-[#11142e] px-3 py-3 text-sm text-white outline-none focus:border-purple-400/60"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-100">
                    Due time
                  </label>

                  <input
                    type="time"
                    {...register("due_time")}
                    className="w-full rounded-xl border border-indigo-300/15 bg-[#11142e] px-3 py-3 text-sm text-white outline-none focus:border-purple-400/60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-indigo-100">
                    Priority
                  </label>

                  <select
                    {...register("priority")}
                    className="w-full rounded-xl border border-indigo-300/15 bg-[#11142e] px-3 py-3 text-sm text-white outline-none focus:border-purple-400/60"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-indigo-100">
                    Status
                  </label>

                  <select
                    {...register("status")}
                    className="w-full rounded-xl border border-indigo-300/15 bg-[#11142e] px-3 py-3 text-sm text-white outline-none focus:border-purple-400/60"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl border border-indigo-300/15 px-4 py-3 text-sm text-indigo-100 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-purple-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : task
                      ? "Save changes"
                      : "Create task"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TaskForm;
