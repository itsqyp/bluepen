import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  ListTodo,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import type { Task, TaskCreateRequest, TaskStatus } from "../../types/task";

import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../../services/taskService";

import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import TaskEmptyState from "./TaskEmptyState";

interface TaskPanelProps {
  onClose: () => void;
}

type TaskFilter = "all" | "active" | "completed";

type TaskGroup = {
  title: string;
  description: string;
  tasks: Task[];
};

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTaskGroups(tasks: Task[]): TaskGroup[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayString = getLocalDateString(today);
  const tomorrowString = getLocalDateString(tomorrow);

  const groups: Record<string, Task[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    upcoming: [],
    noDate: [],
  };

  for (const task of tasks) {
    if (!task.due_date) {
      groups.noDate.push(task);
      continue;
    }

    if (
      task.status !== "completed" &&
      task.status !== "cancelled" &&
      task.due_date < todayString
    ) {
      groups.overdue.push(task);
    } else if (task.due_date === todayString) {
      groups.today.push(task);
    } else if (task.due_date === tomorrowString) {
      groups.tomorrow.push(task);
    } else {
      groups.upcoming.push(task);
    }
  }

  groups.overdue.sort((a, b) =>
    (a.due_date ?? "").localeCompare(b.due_date ?? ""),
  );

  groups.upcoming.sort((a, b) =>
    (a.due_date ?? "").localeCompare(b.due_date ?? ""),
  );

  return [
    {
      title: "Overdue",
      description: "Tasks that need your attention",
      tasks: groups.overdue,
    },
    {
      title: "Today",
      description: "Your tasks for today",
      tasks: groups.today,
    },
    {
      title: "Tomorrow",
      description: "Get ready for what's next",
      tasks: groups.tomorrow,
    },
    {
      title: "Upcoming",
      description: "Tasks scheduled for later",
      tasks: groups.upcoming,
    },
    {
      title: "No due date",
      description: "Tasks without a scheduled date",
      tasks: groups.noDate,
    },
  ];
}

function TaskPanel({ onClose }: TaskPanelProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [parentId, setParentId] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await getTasks();

      // The main list displays top-level tasks.
      // Subtasks are loaded when their parent is expanded.
      setTasks(result.filter((task) => task.parent_id === null));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your tasks.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchInitialTasks = async () => {
      try {
        const result = await getTasks();

        if (!cancelled) {
          setTasks(result.filter((task) => task.parent_id === null));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load your tasks.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchInitialTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  const openCreateForm = (newParentId: string | null = null) => {
    setEditingTask(null);
    setParentId(newParentId);
    setIsFormOpen(true);
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setParentId(null);
    setIsFormOpen(true);
  };

  const handleSaveTask = async (data: TaskCreateRequest) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask(data);
    }

    setIsFormOpen(false);
    setEditingTask(null);
    setParentId(null);

    await loadTasks();
  };

  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`,
    );

    if (!confirmed) return;

    try {
      await deleteTask(task.id);
      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete this task.",
      );
    }
  };

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    try {
      await updateTask(task.id, { status });
      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update task status.",
      );
    }
  };

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "active" &&
          task.status !== "completed" &&
          task.status !== "cancelled") ||
        (filter === "completed" && task.status === "completed");

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const groups = useMemo(() => getTaskGroups(visibleTasks), [visibleTasks]);

  const totalCompleted = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const totalActive = tasks.filter(
    (task) => task.status === "pending" || task.status === "in_progress",
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-[#030513]/95 px-4 py-6 backdrop-blur-xl sm:px-8 sm:py-8"
    >
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to dashboard"
              className="rounded-xl border border-indigo-300/15 bg-white/[0.04] p-3 text-indigo-100 transition hover:bg-purple-500/10 hover:text-white"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <ListTodo className="h-5 w-5 text-purple-300" />

                <h1 className="text-2xl font-semibold text-white sm:text-3xl">
                  My Tasks
                </h1>
              </div>

              <p className="mt-1 text-xs text-indigo-200/50 sm:text-sm">
                Organize your day, one task at a time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task panel"
            className="rounded-xl p-2 text-indigo-200/50 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-indigo-300/10 bg-white/[0.035] p-4">
            <p className="text-xs text-indigo-200/50">Total tasks</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {tasks.length}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-300/10 bg-white/[0.035] p-4">
            <p className="text-xs text-indigo-200/50">Active</p>
            <p className="mt-2 text-2xl font-semibold text-purple-300">
              {totalActive}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-indigo-300/10 bg-white/[0.035] p-4 sm:col-span-1">
            <p className="text-xs text-indigo-200/50">Completed</p>
            <p className="mt-2 text-2xl font-semibold text-green-300">
              {totalCompleted}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-200/40"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your tasks..."
              className="w-full rounded-xl border border-indigo-300/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-indigo-200/30 focus:border-purple-400/50"
            />
          </div>

          <button
            type="button"
            onClick={() => void loadTasks()}
            disabled={isLoading}
            aria-label="Refresh tasks"
            className="flex items-center justify-center gap-2 rounded-xl border border-indigo-300/10 bg-white/[0.04] px-4 py-3 text-sm text-indigo-100 transition hover:bg-white/[0.08] disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => openCreateForm()}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-purple-500"
          >
            <Plus size={17} />
            New task
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {(
            [
              ["all", "All tasks"],
              ["active", "Active"],
              ["completed", "Completed"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-xs font-medium transition ${
                filter === value
                  ? "bg-purple-500/20 text-purple-200 ring-1 ring-purple-400/30"
                  : "bg-white/[0.035] text-indigo-200/50 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Task list */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-purple-300" />
            <p className="mt-4 text-sm text-indigo-200/50">
              Loading your tasks...
            </p>
          </div>
        ) : visibleTasks.length === 0 ? (
          <TaskEmptyState
            onAddTask={() => openCreateForm()}
            message={
              search || filter !== "all"
                ? "No tasks match your current search or filter."
                : "You don't have any tasks yet. Create your first task!"
            }
          />
        ) : (
          <div className="space-y-7">
            {groups.map((group) => {
              if (group.tasks.length === 0) return null;

              return (
                <section key={group.title}>
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-indigo-50">
                        {group.title}
                        <span className="ml-2 text-xs font-normal text-indigo-200/40">
                          {group.tasks.length}
                        </span>
                      </h2>

                      <p className="text-[11px] text-indigo-200/40">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {group.tasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onEdit={openEditForm}
                        onDelete={handleDeleteTask}
                        onStatusChange={handleStatusChange}
                        onAddSubtask={openCreateForm}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / edit form */}
      <TaskForm
        isOpen={isFormOpen}
        task={editingTask}
        parentId={parentId}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
          setParentId(null);
        }}
        onSubmit={handleSaveTask}
      />
    </motion.div>
  );
}

export default TaskPanel;
