export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  completed: number;
  high_priority: number;
}

export interface RawTaskStatsResponse {
  total?: number;
  total_tasks?: number;
  todo?: number;
  pending?: number;
  in_progress?: number;
  inProgress?: number;
  completed?: number;
  done?: number;
  high_priority?: number;
  highPriority?: number;
  stats?: Partial<RawTaskStatsResponse>;
  data?: Partial<RawTaskStatsResponse>;
}
