import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const navigate = useNavigate();
  const baseTotal = stats.total > 0 ? stats.total : 1;

  const rows = [
    {
      label: "To Do",
      count: stats.todo,
      percent: Math.round((stats.todo / baseTotal) * 100),
      barClass: "bg-sky-500 dark:bg-sky-400",
    },
    {
      label: "In Progress",
      count: stats.in_progress,
      percent: Math.round((stats.in_progress / baseTotal) * 100),
      barClass: "bg-amber-400",
    },
    {
      label: "Completed",
      count: stats.completed,
      percent: Math.round((stats.completed / baseTotal) * 100),
      barClass: "bg-emerald-500 dark:bg-emerald-400",
    },
  ];

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <Card className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-8">
        <CardHeader className="flex flex-row items-center justify-between p-0 pb-6">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold tracking-tight">
              Status breakdown
            </CardTitle>
            <CardDescription>
              Distribution across your active task pipeline.
            </CardDescription>
          </div>
          <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold">
            {completionRate}% done
          </span>
        </CardHeader>

        <CardContent className="space-y-5 p-0">
          {rows.map(({ label, count, percent, barClass }) => (
            <div key={label} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">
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

      <Card className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
        <CardHeader className="space-y-2 p-0">
          <CardTitle className="text-lg font-semibold tracking-tight">
            Semantic recall
          </CardTitle>
          <CardDescription>
            Find tasks using natural language instead of exact keywords.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 p-0 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/search")}
            className="glass-pill h-10 w-full justify-between rounded-xl px-4"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Search by meaning</span>
            </span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            onClick={() => navigate("/tasks")}
            className="h-10 w-full justify-between rounded-xl px-4"
          >
            <span>Open task board</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
