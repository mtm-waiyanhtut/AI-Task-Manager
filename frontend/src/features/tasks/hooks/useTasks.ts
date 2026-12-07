import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { ApiErrorPayload } from "@/services/api/errorHandler";
import { tasksService } from "../services/tasks.service";
import type {
  CreateTaskPayload,
  Task,
  TaskFilters,
  TaskStatus,
  UpdateTaskPayload,
} from "../types/task.types";

function resolveErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const msg = (err as ApiErrorPayload).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({
    status: "all",
    priority: "all",
    query: "",
  });

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await tasksService.list();
      setTasks(list);
    } catch (err) {
      setError(resolveErrorMessage(err, "Failed to load tasks."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const createTask = async (payload: CreateTaskPayload) => {
    setIsSubmitting(true);
    try {
      const created = await tasksService.create(payload);
      setTasks((prev) => [created, ...prev]);
      toast.success("Task created");
      return created;
    } catch (err) {
      toast.error(resolveErrorMessage(err, "Could not create task."));
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateTask = async (id: number, payload: UpdateTaskPayload) => {
    setIsSubmitting(true);
    try {
      const updated = await tasksService.update(id, payload);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      toast.success("Task updated");
      return updated;
    } catch (err) {
      toast.error(resolveErrorMessage(err, "Could not update task."));
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleComplete = async (task: Task) => {
    const nextStatus: TaskStatus =
      task.status === "completed" ? "todo" : "completed";
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)),
    );
    try {
      const updated = await tasksService.update(task.id, {
        status: nextStatus,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      toast.error(resolveErrorMessage(err, "Failed to update status."));
    }
  };

  const deleteTask = async (id: number) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await tasksService.remove(id);
      toast.success("Task deleted");
    } catch (err) {
      setTasks(snapshot);
      toast.error(resolveErrorMessage(err, "Could not delete task."));
    }
  };

  const filteredTasks = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filters.status !== "all" && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== "all" && task.priority !== filters.priority) {
        return false;
      }
      if (q) {
        const hay = `${task.title} ${task.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filters]);

  return {
    tasks,
    filteredTasks,
    filters,
    setFilters,
    isLoading,
    isSubmitting,
    error,
    refresh: fetchTasks,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  };
}
