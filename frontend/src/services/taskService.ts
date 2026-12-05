import { apiRequest } from "./api";

import type { Task, TaskCreateRequest, TaskUpdateRequest } from "../types/task";

const TASK_ENDPOINT = "/api/v1/tasks";

/**
 * Get all tasks belonging to the authenticated user.
 */
export async function getTasks(): Promise<Task[]> {
  return apiRequest<Task[]>(`${TASK_ENDPOINT}/`);
}

/**
 * Get a specific task.
 */
export async function getTask(taskId: string): Promise<Task> {
  return apiRequest<Task>(`${TASK_ENDPOINT}/${taskId}`);
}

/**
 * Create a new task.
 */
export async function createTask(data: TaskCreateRequest): Promise<Task> {
  return apiRequest<Task>(`${TASK_ENDPOINT}/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Update an existing task.
 */
export async function updateTask(
  taskId: string,
  data: TaskUpdateRequest,
): Promise<Task> {
  return apiRequest<Task>(`${TASK_ENDPOINT}/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

/**
 * Delete a task.
 */
export async function deleteTask(taskId: string): Promise<void> {
  return apiRequest<void>(`${TASK_ENDPOINT}/${taskId}`, {
    method: "DELETE",
  });
}

/**
 * Get all subtasks belonging to a parent task.
 */
export async function getSubtasks(taskId: string): Promise<Task[]> {
  return apiRequest<Task[]>(`${TASK_ENDPOINT}/${taskId}/subtasks`);
}
