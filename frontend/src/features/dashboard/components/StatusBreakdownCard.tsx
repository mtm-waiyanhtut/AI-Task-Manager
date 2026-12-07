import { CheckCircle2, Clock, Flame, Layers } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { TaskStats } from "../types/dashboard.types";

interface StatusBreakdownCardProps {
  stats: TaskStats;
  isLoading: boolean;
}

export function StatusBreakdownCard({
  stats,
  isLoading,
}: StatusBreakdownCardProps) {
  const activeCount = Math.max(0, stats.todo + stats.in_progress);
  const nonArchivedTotal = Math.max(0, stats.total - stats.archived);
  const baseTotal = stats.total > 0 ? stats.total : 1;

  const rows = [
    {
      label: "To Do",
      count: stats.todo,
      percent: Math.round((stats.todo / baseTotal) * 100),
      barClass: "bg-violet-500 dark:bg-violet-400",
    },
    {
      label: "In Progress",
      count: stats.in_progress,
      percent: Math.round((stats.in_progress / baseTotal) * 100),
      barClass: "bg-sky-500 dark:bg-sky-400",
    },
    {
      label: "Completed",
      count: stats.completed,
      percent: Math.round((stats.completed / baseTotal) * 100),
      barClass: "bg-emerald-500 dark:bg-emerald-400",
    },
    {
      label: "Archived",
      count: stats.archived,
      percent: Math.round((stats.archived / baseTotal) * 100),
      barClass: "bg-slate-400 dark:bg-slate-500",
    },
  ];

  // Calculate completion rate against active (non-archived) tasks
  const completionRate =
    nonArchivedTotal > 0
      ? Math.round((stats.completed / nonArchivedTotal) * 100)
      : 0;

  // Share of active open work currently being worked on
  const momentumRate =
    activeCount > 0 ? Math.round((stats.in_progress / activeCount) * 100) : 0;

  const allActiveCleared = activeCount === 0;
  const workloadHint = allActiveCleared
    ? "All active tasks cleared — nice momentum."
    : stats.in_progress === 0
      ? `${stats.todo} task${stats.todo === 1 ? "" : "s"} queued — pick one to move into progress.`
      : `${stats.in_progress} in flight (${momentumRate}% of open work) and ${stats.todo} queued.`;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left 8 cols: Full 4-status distribution */}
      <Card className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-8">
        <CardHeader className="flex flex-row items-center justify-between p-0 pb-6">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold tracking-tight">
              Status breakdown
            </CardTitle>
            <CardDescription>
              Distribution across all {stats.total} tasks in your workspace.
            </CardDescription>
          </div>
          <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold tabular-nums">
            {isLoading ? "—" : `${completionRate}% active done`}
          </span>
        </CardHeader>

        <CardContent className="space-y-4 p-0">
          {rows.map(({ label, count, percent, barClass }) => (
            <div key={label} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground tabular-nums">
                  {isLoading ? "—" : `${count} (${percent}%)`}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-foreground/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                  style={{ width: isLoading ? "0%" : `${percent}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Right 4 cols: Actionable Workload & Execution Insights */}
      <Card className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
        <div className="space-y-5">
          <CardHeader className="space-y-1 p-0">
            <CardTitle className="text-lg font-semibold tracking-tight">
              Workload & pace
            </CardTitle>
            <CardDescription>
              Live snapshot of open work vs. finished tasks.
            </CardDescription>
          </CardHeader>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/60 bg-background/45 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Layers className="h-3.5 w-3.5 text-violet-500" />
                <span>Open Queue</span>
              </div>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {isLoading ? "—" : activeCount}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                {stats.todo} todo · {stats.in_progress} active
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/45 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flame className="h-3.5 w-3.5 text-sky-500" />
                <span>In-Flight</span>
              </div>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {isLoading ? "—" : `${momentumRate}%`}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                of open tasks active
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-border/60 bg-background/45 p-3.5 text-xs text-muted-foreground">
            {allActiveCleared ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
            )}
            <p className="leading-relaxed">
              {isLoading ? "Calculating workload..." : workloadHint}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
