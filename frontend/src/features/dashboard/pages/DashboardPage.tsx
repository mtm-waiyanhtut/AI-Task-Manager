import { useState } from "react";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TaskFormModal } from "@/features/tasks/components/TaskFormModal";
import { tasksService } from "@/features/tasks/services/tasks.service";
import type { CreateTaskPayload } from "@/features/tasks/types/task.types";
import { normalizeApiError } from "@/services/api/errorHandler";
import { useAuth } from "@/store/authStore";
import { EmptyTasksState } from "../components/EmptyTasksState";
import { StatCardsGrid } from "../components/StatCardsGrid";
import { StatusBreakdownCard } from "../components/StatusBreakdownCard";
import { useDashboardStats } from "../hooks/useDashboardStats";

export function DashboardPage() {
  const { user } = useAuth();
  const { stats, isLoading, error, refresh } = useDashboardStats();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const displayName =
    user?.full_name || user?.username || user?.email || "there";
  const hasNoTasks = !isLoading && !error && stats.total === 0;

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const handleCreateTask = async (payload: CreateTaskPayload) => {
    setIsCreating(true);
    try {
      await tasksService.create(payload);
      toast.success("Task created");
      await refresh();
    } catch (err) {
      toast.error(normalizeApiError(err).message || "Could not create task.");
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-7">
        {/* Executive Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {formattedDate}
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Executive Overview · {displayName}
            </h1>
            <p className="text-sm text-muted-foreground">
              Real-time workspace throughput, pipeline allocation, and priority
              load.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void refresh()}
              disabled={isLoading}
              aria-label="Refresh telemetry"
              className="glass-pill h-10 w-10 rounded-xl"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>

            <Button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="h-10 gap-2 rounded-xl px-4"
            >
              <Plus className="h-4 w-4" />
              <span>New Task</span>
            </Button>
          </div>
        </div>

        {/* Error state */}
        {!isLoading && error && (
          <Card className="glass-panel flex flex-col items-start justify-between gap-4 rounded-3xl border-destructive/40 p-6 sm:flex-row sm:items-center">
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

        {/* Empty Workspace State */}
        {hasNoTasks && (
          <EmptyTasksState onCreateTask={() => setIsCreateOpen(true)} />
        )}

        {/* Populated Executive Telemetry */}
        {!error && (isLoading || stats.total > 0) && (
          <div className="space-y-5">
            <StatCardsGrid stats={stats} isLoading={isLoading} />
            <StatusBreakdownCard stats={stats} isLoading={isLoading} />
          </div>
        )}
      </div>

      <TaskFormModal
        open={isCreateOpen}
        isSubmitting={isCreating}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateTask}
      />
    </MainLayout>
  );
}
