import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type {
  CreateTaskPayload,
  Task,
  UpdateTaskPayload,
} from "../types/task.types";

function unwrapList(raw: unknown): Task[] {
  if (Array.isArray(raw)) return raw as Task[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.tasks)) return obj.tasks as Task[];
    if (Array.isArray(obj.items)) return obj.items as Task[];
    if (Array.isArray(obj.data)) return obj.data as Task[];
  }
  return [];
}

function unwrapItem(raw: unknown): Task {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (obj.task && typeof obj.task === "object") return obj.task as Task;
    if (obj.data && typeof obj.data === "object") return obj.data as Task;
  }
  return raw as Task;
}

export const tasksService = {
  async list(): Promise<Task[]> {
    const { data } = await apiClient.get(API_ENDPOINTS.tasks.root);
    return unwrapList(data);
  },

  async create(payload: CreateTaskPayload): Promise<Task> {
    const { data } = await apiClient.post(API_ENDPOINTS.tasks.root, payload);
    return unwrapItem(data);
  },

  async update(id: number, payload: UpdateTaskPayload): Promise<Task> {
    const { data } = await apiClient.patch(
      API_ENDPOINTS.tasks.byId(id),
      payload,
    );
    return unwrapItem(data);
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.tasks.byId(id));
  },
};
