import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { normalizeApiError } from "@/services/api/errorHandler";
import type { RawTaskStatsResponse, TaskStats } from "../types/dashboard.types";

function normalizeStats(raw: RawTaskStatsResponse | undefined): TaskStats {
  const source = raw?.stats ?? raw?.data ?? raw ?? {};

  return {
    total: Number(source.total ?? source.total_tasks ?? 0),
    todo: Number(source.todo ?? 0),
    in_progress: Number(source.in_progress ?? source.inProgress ?? 0),
    completed: Number(source.completed ?? source.done ?? 0),
    archived: Number(source.archived ?? source.is_archived ?? 0),
    high_priority: Number(source.high_priority ?? source.highPriority ?? 0),
  };
}

export const dashboardService = {
  async getStats(): Promise<TaskStats> {
    try {
      const { data } = await apiClient.get<RawTaskStatsResponse>(
        API_ENDPOINTS.tasks.stats,
      );
      return normalizeStats(data);
    } catch (error) {
      throw normalizeApiError(error);
    }
  },
};
