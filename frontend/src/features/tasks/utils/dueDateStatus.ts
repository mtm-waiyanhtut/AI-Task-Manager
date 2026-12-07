import type { TaskStatus } from "../types/task.types";

export type DueDateState =
  | "overdue"
  | "due_today"
  | "due_soon"
  | "upcoming"
  | null;

export interface DueDateBadgeMeta {
  state: DueDateState;
  label: string;
  className: string;
}

function parseCalendarDate(isoOrDateStr: string): Date | null {
  const datePart = isoOrDateStr.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function getDueDateBadgeMeta(
  dueDate: string | null | undefined,
  taskStatus: TaskStatus,
  soonDays = 2,
): DueDateBadgeMeta | null {
  if (!dueDate) return null;
  if (taskStatus === "completed" || taskStatus === "archived") {
    return {
      state: "upcoming",
      label: `Due ${dueDate.slice(0, 10)}`,
      className: "text-muted-foreground",
    };
  }

  const target = parseCalendarDate(dueDate);
  if (!target) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((target.getTime() - today.getTime()) / msPerDay);

  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    return {
      state: "overdue",
      label:
        absDays === 1
          ? `Overdue by 1 day (${dueDate.slice(0, 10)})`
          : `Overdue by ${absDays} days (${dueDate.slice(0, 10)})`,
      className: "font-medium text-rose-700 dark:text-rose-300",
    };
  }

  if (diffDays === 0) {
    return {
      state: "due_today",
      label: `Due today (${dueDate.slice(0, 10)})`,
      className: "font-medium text-amber-800 dark:text-amber-300",
    };
  }

  if (diffDays <= soonDays) {
    return {
      state: "due_soon",
      label:
        diffDays === 1
          ? `Due tomorrow (${dueDate.slice(0, 10)})`
          : `Due in ${diffDays} days (${dueDate.slice(0, 10)})`,
      className: "font-medium text-sky-800 dark:text-sky-300",
    };
  }

  return {
    state: "upcoming",
    label: `Due ${dueDate.slice(0, 10)}`,
    className: "text-muted-foreground",
  };
}
