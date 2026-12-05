export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  parent_id: string | null;

  due_date: string | null;
  due_time: string | null;

  status: TaskStatus;
  priority: TaskPriority;
  position: number;

  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreateRequest {
  title: string;
  description?: string | null;
  parent_id?: string | null;

  due_date?: string | null;
  due_time?: string | null;

  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
}

export interface TaskUpdateRequest {
  title?: string;
  description?: string | null;
  parent_id?: string | null;

  due_date?: string | null;
  due_time?: string | null;

  status?: TaskStatus;
  priority?: TaskPriority;
  position?: number;
}
