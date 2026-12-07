import type { Task } from "@/features/tasks/types/task.types";

export interface SemanticSearchResultItem {
  score: number;
  distance: number;
  task: Task;
}

export interface SemanticSearchResponse {
  results: SemanticSearchResultItem[];
  count: number;
}
