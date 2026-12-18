import { useCallback, useMemo, useState } from "react";
import { normalizeApiError } from "@/services/api/errorHandler";
import { tasksService } from "@/features/tasks";
import type { Task, TaskStatus, UpdateTaskPayload } from "@/features/tasks";
import { searchService } from "../services/search.service";
import type { SemanticSearchResultItem } from "../types/search.types";
import { computeCelebrationThreshold } from "../utils/searchThreshold";
import { notify } from "@/components/common/AppNotification";

function resolveErrorMessage(err: unknown, fallback: string): string {
  const normalized = normalizeApiError(err);
  return normalized.message?.trim() ? normalized.message : fallback;
}

export function useSemanticSearch() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [limit, setLimit] = useState<number>(10);
  const [results, setResults] = useState<SemanticSearchResultItem[]>([]);
  const [searchCount, setSearchCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const celebrationThreshold = useMemo(
    () => computeCelebrationThreshold(results),
    [results],
  );

  const executeSearch = useCallback(
    async (rawQuery: string, searchLimit: number) => {
      const cleaned = rawQuery.trim();
      if (!cleaned) {
        setError("Please enter a search query.");
        return;
      }

      setIsLoading(true);
      setError(null);
      setSubmittedQuery(cleaned);

      try {
        const data = await searchService.semanticSearch({
          q: cleaned,
          limit: searchLimit,
        });
        setResults(data.results ?? []);
        setSearchCount((c) => c + 1);
        setHasSearched(true);
      } catch (err) {
        setError(resolveErrorMessage(err, "Failed to run semantic search."));
        setResults([]);
        setHasSearched(true);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const refreshResults = useCallback(async () => {
    if (!submittedQuery) return;
    await executeSearch(submittedQuery, limit);
  }, [executeSearch, limit, submittedQuery]);

  const updateTask = useCallback(
    async (taskId: number, payload: UpdateTaskPayload): Promise<Task> => {
      setIsSubmitting(true);
      try {
        const updated = await tasksService.update(taskId, payload);
        setResults((prev) =>
          prev.map((item) =>
            item.task.id === taskId ? { ...item, task: updated } : item,
          ),
        );
        notify.success("Task updated");
        return updated;
      } catch (err) {
        notify.error(resolveErrorMessage(err, "Could not update task."));
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const toggleComplete = useCallback(
    async (task: Task) => {
      const nextStatus: TaskStatus =
        task.status === "completed" ? "todo" : "completed";
      const previous = results;

      setResults((prev) =>
        prev.map((item) =>
          item.task.id === task.id
            ? { ...item, task: { ...item.task, status: nextStatus } }
            : item,
        ),
      );

      try {
        const updated = await tasksService.update(task.id, {
          status: nextStatus,
        });
        setResults((prev) =>
          prev.map((item) =>
            item.task.id === task.id ? { ...item, task: updated } : item,
          ),
        );
      } catch (err) {
        setResults(previous);
        notify.error(resolveErrorMessage(err, "Failed to update status."));
      }
    },
    [results],
  );

  const deleteTask = useCallback(
    async (taskId: number) => {
      const previous = results;
      setResults((prev) => prev.filter((item) => item.task.id !== taskId));

      try {
        await tasksService.remove(taskId);
        notify.success("Task deleted");
      } catch (err) {
        setResults(previous);
        notify.error(resolveErrorMessage(err, "Could not delete task."));
      }
    },
    [results],
  );

  return {
    query,
    setQuery,
    submittedQuery,
    limit,
    setLimit,
    results,
    celebrationThreshold,
    searchCount,
    hasSearched,
    isLoading,
    isSubmitting,
    error,
    executeSearch,
    refreshResults,
    updateTask,
    toggleComplete,
    deleteTask,
  };
}
