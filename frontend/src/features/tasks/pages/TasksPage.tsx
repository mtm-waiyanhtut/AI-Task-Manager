import { useState } from "react";
import { AlertCircle, Inbox, Plus, RefreshCw, Search } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TaskFormModal } from "../components/TaskFormModal";
import { TaskItemCard } from "../components/TaskItemCard";
import { useTasks } from "../hooks/useTasks";
import type { Task, TaskPriority, TaskStatus } from "../types/task.types";

export function TasksPage() {
  const {
    tasks,
    filteredTasks,
    filters,
    setFilters,
    isLoading,
    isSubmitting,
    error,
    refresh,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Tasks
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage, prioritize, and track your workspace tasks.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void refresh()}
              disabled={isLoading}
              aria-label="Refresh tasks"
              className="glass-pill h-10 w-10 rounded-xl"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>

            <Button
              type="button"
              onClick={openCreateModal}
              className="h-10 gap-2 rounded-xl px-4"
            >
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <Card className="glass-panel flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.query}
              onChange={(e) =>
                setFilters((f) => ({ ...f, query: e.target.value }))
              }
              placeholder="Filter tasks by title or description..."
              className="h-10 rounded-xl pl-9"
            />
          </div>

          <div className="flex gap-2.5">
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  status: e.target.value as TaskStatus | "all",
                }))
              }
              aria-label="Filter by status"
              className="h-10 rounded-xl border border-input bg-background/60 px-3 text-sm outline-none focus:border-primary"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  priority: e.target.value as TaskPriority | "all",
                }))
              }
              aria-label="Filter by priority"
              className="h-10 rounded-xl border border-input bg-background/60 px-3 text-sm outline-none focus:border-primary"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </Card>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-48 animate-pulse rounded bg-foreground/15" />
                    <div className="h-3 w-72 animate-pulse rounded bg-foreground/10" />
                  </div>
                  <div className="h-8 w-20 animate-pulse rounded-xl bg-foreground/10" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <Card className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl border-destructive/40 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refresh()}
              className="rounded-xl"
            >
              Retry
            </Button>
          </Card>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredTasks.length === 0 && (
          <Card className="glass-panel rounded-3xl px-6 py-9 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 text-muted-foreground">
                <Inbox className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-foreground/75">
                {tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {tasks.length === 0
                  ? "Create your first task to start organizing your workflow."
                  : "Try clearing your search or status filters."}
              </p>
              {tasks.length === 0 && (
                <Button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 h-10 gap-2 rounded-xl px-5"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create task</span>
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Task List */}
        {!isLoading && !error && filteredTasks.length > 0 && (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskItemCard
                key={task.id}
                task={task}
                onToggleComplete={(t) => void toggleComplete(t)}
                onEdit={openEditModal}
                onDelete={(id) => void deleteTask(id)}
              />
            ))}
          </div>
        )}
      </div>

      <TaskFormModal
        open={modalOpen}
        initialTask={editingTask}
        isSubmitting={isSubmitting}
        onClose={() => setModalOpen(false)}
        onSubmit={(payload) =>
          editingTask
            ? updateTask(editingTask.id, payload)
            : createTask(payload)
        }
      />
    </MainLayout>
  );
}
