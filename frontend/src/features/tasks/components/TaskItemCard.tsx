import type { ReactNode } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Task, TaskPriority, TaskStatus } from "../types/task.types";
import { getDueDateBadgeMeta } from "../utils/dueDateStatus";

const STATUS_BADGE: Record<TaskStatus, { label: string; className: string }> = {
  todo: {
    label: "To Do",
    className:
      "bg-amber-400/20 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  },
  in_progress: {
    label: "In Progress",
    className:
      "bg-sky-400/20 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
  },
  completed: {
    label: "Completed",
    className:
      "bg-emerald-400/20 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  },
  archived: {
    label: "Archived",
    className:
      "bg-slate-400/20 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300",
  },
};

const PRIORITY_BADGE: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  low: {
    label: "Low",
    className: "bg-foreground/5 text-muted-foreground",
  },
  medium: {
    label: "Medium",
    className:
      "bg-violet-400/20 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200",
  },
  high: {
    label: "High",
    className:
      "bg-orange-400/20 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200",
  },
};

export interface TaskItemCardProps {
  task: Task;
  extraBadges?: ReactNode;
  cardClassName?: string;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

export function TaskItemCard({
  task,
  extraBadges,
  cardClassName = "",
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskItemCardProps) {
  const isCompleted = task.status === "completed";
  const statusMeta = STATUS_BADGE[task.status] ?? STATUS_BADGE.todo;
  const priorityMeta = PRIORITY_BADGE[task.priority] ?? PRIORITY_BADGE.medium;
  const dueMeta = getDueDateBadgeMeta(task.due_date, task.status);

  const borderOverride =
    cardClassName || (dueMeta?.state === "overdue" ? "border-rose-500/35" : "");

  return (
    <Card
      className={`glass-panel group flex flex-col justify-between gap-4 rounded-2xl p-4 transition hover:border-primary/30 sm:flex-row sm:items-center sm:px-5 ${borderOverride}`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={isCompleted ? "Mark as to do" : "Mark as completed"}
          className="mt-0.5 text-muted-foreground transition hover:text-primary"
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`font-medium leading-snug ${
                isCompleted ? "text-muted-foreground line-through" : ""
              }`}
            >
              {task.title}
            </h3>

            {extraBadges}

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${priorityMeta.className}`}
            >
              {priorityMeta.label}
            </span>
          </div>

          {task.description && (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {task.description}
            </p>
          )}

          {(dueMeta || (Array.isArray(task.tags) && task.tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-muted-foreground">
              {dueMeta && (
                <span
                  className={`inline-flex items-center gap-1.5 ${dueMeta.className}`}
                >
                  {dueMeta.state === "overdue" ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  ) : (
                    <Calendar className="h-3.5 w-3.5" />
                  )}
                  <span>{dueMeta.label}</span>
                </span>
              )}

              {Array.isArray(task.tags) && task.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-foreground/5 px-2 py-0.5 text-[11px]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
          className="h-9 w-9 rounded-xl"
        >
          <Pencil className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
          className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
