import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type {
  CreateTaskPayload,
  Task,
  UpdateTaskPayload,
} from "../types/task.types";

interface PaginatedTasksResponse {
  items: Task[];
  total: number;
  limit: number;
  offset: number;
}

function parseTaskList(raw: unknown): Task[] {
  if (
    raw &&
    typeof raw === "object" &&
    Array.isArray((raw as PaginatedTasksResponse).items)
  ) {
    return (raw as PaginatedTasksResponse).items;
  }
  throw new Error("Unexpected tasks list response format from server.");
}

function parseTaskItem(raw: unknown): Task {
  if (raw && typeof raw === "object" && "id" in raw && "title" in raw) {
    return raw as Task;
  }
  throw new Error("Unexpected task item response format from server.");
}

export const tasksService = {
  async list(): Promise<Task[]> {
    const { data } = await apiClient.get(API_ENDPOINTS.tasks.root);
    return parseTaskList(data);
  },

  async create(payload: CreateTaskPayload): Promise<Task> {
    const { data } = await apiClient.post(API_ENDPOINTS.tasks.root, payload);
    return parseTaskItem(data);
  },

  async update(id: number, payload: UpdateTaskPayload): Promise<Task> {
    const { data } = await apiClient.patch(
      API_ENDPOINTS.tasks.byId(id),
      payload,
    );
    return parseTaskItem(data);
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.tasks.byId(id));
  },
};
