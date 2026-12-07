import { Activity, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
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

  const segments = [
    {
      key: "in_progress",
      label: "In Progress",
      count: stats.in_progress,
      percent: Math.round((stats.in_progress / baseTotal) * 100),
      exactWidth: (stats.in_progress / baseTotal) * 100,
      barClass: "bg-sky-500 dark:bg-sky-400",
      dotClass: "bg-sky-500 dark:bg-sky-400",
    },
    {
      key: "todo",
      label: "To Do",
      count: stats.todo,
      percent: Math.round((stats.todo / baseTotal) * 100),
      exactWidth: (stats.todo / baseTotal) * 100,
      barClass: "bg-violet-500 dark:bg-violet-400",
      dotClass: "bg-violet-500 dark:bg-violet-400",
    },
    {
      key: "completed",
      label: "Completed",
      count: stats.completed,
      percent: Math.round((stats.completed / baseTotal) * 100),
      exactWidth: (stats.completed / baseTotal) * 100,
      barClass: "bg-emerald-500 dark:bg-emerald-400",
      dotClass: "bg-emerald-500 dark:bg-emerald-400",
    },
    {
      key: "archived",
      label: "Archived",
      count: stats.archived,
      percent: Math.round((stats.archived / baseTotal) * 100),
      exactWidth: (stats.archived / baseTotal) * 100,
      barClass: "bg-slate-400 dark:bg-slate-500",
      dotClass: "bg-slate-400 dark:bg-slate-500",
    },
  ];

  const completionRate =
    nonArchivedTotal > 0
      ? Math.round((stats.completed / nonArchivedTotal) * 100)
      : 0;

  const inFlightShare =
    activeCount > 0 ? Math.round((stats.in_progress / activeCount) * 100) : 0;

  // SVG radial ring math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference -
    (Math.min(100, Math.max(0, completionRate)) / 100) * circumference;

  const allCleared = activeCount === 0;
  const bottlenecked = stats.in_progress === 0 && stats.todo > 0;

  const executiveSummary = allCleared
    ? "Zero open bottlenecks. All active deliverables have been closed out."
    : bottlenecked
      ? `${stats.todo} item${stats.todo === 1 ? "" : "s"} sitting in backlog with nothing actively in motion.`
      : `${stats.in_progress} active stream${stats.in_progress === 1 ? "" : "s"} running (${inFlightShare}% of open queue) alongside ${stats.todo} queued.`;

  return (
    <section
      aria-label="Workspace telemetry"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Left 7 Cols: Portfolio Composition */}
      <Card className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-7">
        <div className="space-y-6">
          <CardHeader className="flex flex-row items-start justify-between gap-4 p-0">
            <div className="space-y-1">
              <CardTitle className="text-lg font-semibold tracking-tight">
                Portfolio composition
              </CardTitle>
              <CardDescription>
                Proportional allocation across {stats.total} total tasks.
              </CardDescription>
            </div>
            <span className="glass-pill shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums">
              {isLoading ? "—" : `${nonArchivedTotal} active scope`}
            </span>
          </CardHeader>

          {/* Unified Segmented Bar */}
          <div className="space-y-2.5">
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-foreground/10 p-0.5">
              {!isLoading &&
                segments.map(
                  ({ key, label, exactWidth, barClass }) =>
                    exactWidth > 0 && (
                      <div
                        key={key}
                        title={`${label}: ${Math.round(exactWidth)}%`}
                        style={{ width: `${exactWidth}%` }}
                        className={`h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full ${barClass}`}
                      />
                    ),
                )}
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Execution pipeline</span>
              <span className="tabular-nums">100% workspace</span>
            </div>
          </div>

          {/* 2x2 Metric Breakdown */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {segments.map(({ key, label, count, percent, dotClass }) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-2xl border border-border/60 bg-background/45 px-4 py-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-sm font-semibold">
                    {isLoading ? "—" : count}
                  </span>
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    {isLoading ? "" : `(${percent}%)`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Right 5 Cols: Executive Velocity Ring */}
      <Card className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-7 lg:col-span-5">
        <CardHeader className="space-y-1 p-0">
          <CardTitle className="text-lg font-semibold tracking-tight">
            Execution velocity
          </CardTitle>
          <CardDescription>
            Net completion efficiency excluding archived items.
          </CardDescription>
        </CardHeader>

        {/* Radial Ring + Key Ratios */}
        <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg
              className="h-32 w-32 -rotate-90 transform"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r={radius}
                strokeWidth="10"
                className="fill-none stroke-foreground/10"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={isLoading ? circumference : strokeOffset}
                className="fill-none stroke-emerald-500 transition-all duration-700 ease-out dark:stroke-emerald-400"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold tracking-tight tabular-nums">
                {isLoading ? "—" : `${completionRate}%`}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Completed
              </span>
            </div>
          </div>

          <div className="w-full space-y-3">
            <div className="rounded-2xl border border-border/60 bg-background/45 px-4 py-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-sky-500" />
                  <span>In-Flight Ratio</span>
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {isLoading ? "—" : `${inFlightShare}%`}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/45 px-4 py-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>Priority Load</span>
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {isLoading ? "—" : `${stats.high_priority} high`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Readout Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/45 p-4 text-xs text-muted-foreground">
          {allCleared ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          ) : bottlenecked ? (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          ) : (
            <Activity className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          )}
          <p className="leading-relaxed">
            {isLoading
              ? "Synthesizing workspace telemetry..."
              : executiveSummary}
          </p>
        </div>
      </Card>
    </section>
  );
}
