export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  completed: number;
  archived: number;
  high_priority: number;
}

export interface RawTaskStatsResponse {
  total?: number;
  total_tasks?: number;
  todo?: number;
  in_progress?: number;
  inProgress?: number;
  completed?: number;
  done?: number;
  archived?: number;
  is_archived?: number;
  high_priority?: number;
  highPriority?: number;
  stats?: Partial<RawTaskStatsResponse>;
  data?: Partial<RawTaskStatsResponse>;
}
