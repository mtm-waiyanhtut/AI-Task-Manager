import { CheckCircle2, Clock, Flame, ListTodo } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TaskStats } from "../types/dashboard.types";

interface StatCardsGridProps {
  stats: TaskStats;
  isLoading: boolean;
}

export function StatCardsGrid({ stats, isLoading }: StatCardsGridProps) {
  const cards = [
    {
      label: "Total Tasks",
      value: stats.total,
      icon: ListTodo,
      badgeClass: "bg-violet-400/20 text-violet-800 dark:text-violet-200",
    },
    {
      label: "In Progress",
      value: stats.in_progress,
      icon: Clock,
      badgeClass: "bg-sky-400/20 text-sky-800 dark:text-sky-200",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      badgeClass: "bg-emerald-400/20 text-emerald-800 dark:text-emerald-200",
    },
    {
      label: "High Priority",
      value: stats.high_priority,
      icon: Flame,
      badgeClass: "bg-amber-400/20 text-amber-800 dark:text-amber-200",
    },
  ];

  return (
    <section
      aria-label="Task metrics"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map(({ label, value, icon: Icon, badgeClass }) => (
        <Card key={label} className="glass-panel rounded-3xl p-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-2xl ${badgeClass}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="h-9 w-16 animate-pulse rounded-xl bg-foreground/10" />
            ) : (
              <p className="text-3xl font-semibold tracking-tight tabular-nums">
                {value}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
