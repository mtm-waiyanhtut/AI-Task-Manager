import { CheckCircle2, Flame, Layers, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TaskStats } from "../types/dashboard.types";

interface StatCardsGridProps {
  stats: TaskStats;
  isLoading: boolean;
}

export function StatCardsGrid({ stats, isLoading }: StatCardsGridProps) {
  const openQueue = Math.max(0, stats.todo + stats.in_progress);
  const nonArchived = Math.max(0, stats.total - stats.archived);
  const completionPct =
    nonArchived > 0 ? Math.round((stats.completed / nonArchived) * 100) : 0;
  const inFlightPct =
    openQueue > 0 ? Math.round((stats.in_progress / openQueue) * 100) : 0;

  const priorityStatus =
    stats.high_priority === 0
      ? "All clear"
      : openQueue > 0 && stats.high_priority / openQueue >= 0.5
        ? "High concentration"
        : "Active focus";

  const cards = [
    {
      label: "Total Scope",
      value: stats.total,
      meta: `${nonArchived} active · ${stats.archived} archived`,
      icon: Layers,
      accent: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    {
      label: "Open Pipeline",
      value: openQueue,
      meta: `${stats.in_progress} in flight (${inFlightPct}%) · ${stats.todo} queued`,
      icon: TrendingUp,
      accent: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    },
    {
      label: "Delivered",
      value: stats.completed,
      meta: `${completionPct}% of active scope completed`,
      icon: CheckCircle2,
      accent: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "High Priority",
      value: stats.high_priority,
      meta: priorityStatus,
      icon: Flame,
      accent: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },
  ];

  return (
    <section
      aria-label="Executive metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ label, value, meta, icon: Icon, accent }) => (
        <Card
          key={label}
          className="glass-panel rounded-3xl p-6 transition-colors hover:border-primary/25"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-4">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {label}
            </CardTitle>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-2xl ${accent}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          </CardHeader>

          <CardContent className="space-y-1.5 p-0">
            {isLoading ? (
              <>
                <div className="h-9 w-20 animate-pulse rounded-xl bg-foreground/10" />
                <div className="h-3.5 w-36 animate-pulse rounded bg-foreground/10" />
              </>
            ) : (
              <>
                <p className="text-3xl font-bold tracking-tight tabular-nums">
                  {value}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {meta}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
