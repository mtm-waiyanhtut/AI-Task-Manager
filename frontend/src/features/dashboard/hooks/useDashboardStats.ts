import { useCallback, useEffect, useState } from "react";
import type { ApiErrorPayload } from "@/services/api/errorHandler";
import { dashboardService } from "../services/dashboard.service";
import type { TaskStats } from "../types/dashboard.types";

const INITIAL_STATS: TaskStats = {
  total: 0,
  todo: 0,
  in_progress: 0,
  completed: 0,
  high_priority: 0,
};

export function useDashboardStats() {
  const [stats, setStats] = useState<TaskStats>(INITIAL_STATS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      const apiErr = err as ApiErrorPayload;
      setError(apiErr.message || "Failed to load task statistics");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refresh: fetchStats,
  };
}
