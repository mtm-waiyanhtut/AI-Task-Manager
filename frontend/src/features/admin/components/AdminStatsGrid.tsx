import {
  Activity,
  CheckSquare,
  MessageSquare,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DerivedAdminDashboardMetrics } from "../utils/adminMetrics";

interface AdminStatsGridProps {
  metrics: DerivedAdminDashboardMetrics;
  isLoading: boolean;
}

export function AdminStatsGrid({ metrics, isLoading }: AdminStatsGridProps) {
  const cards = [
    {
      title: "Total Users",
      value: metrics.totalUsers,
      hint: `${metrics.adminCount} admin${metrics.adminCount === 1 ? "" : "s"} in directory`,
      icon: Users,
    },
    {
      title: "Active Accounts",
      value: metrics.activeUsers,
      hint: `${metrics.activeRatePercent}% active rate`,
      icon: UserCheck,
    },
    {
      title: "Deactivated Accounts",
      value: metrics.inactiveUsers,
      hint: "Suspended / inactive logins",
      icon: UserX,
    },
    {
      title: "Total Tasks",
      value: metrics.totalTasks,
      hint: `${metrics.avgTasksPerUser} avg per user`,
      icon: CheckSquare,
    },
    {
      title: "RAG Chat Messages",
      value: metrics.totalMessages,
      hint: `${metrics.avgMessagesPerUser} avg per user`,
      icon: MessageSquare,
    },
    {
      title: "Platform Activity",
      value: `${metrics.activeRatePercent}%`,
      hint: `${metrics.totalTasks + metrics.totalMessages} total tracked items`,
      icon: Activity,
    },
  ];

  if (isLoading && metrics.totalUsers === 0 && metrics.totalTasks === 0) {
    return (
      <section
        aria-label="Admin dashboard metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <Card key={idx} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 w-28 rounded bg-muted" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-7 w-16 rounded bg-muted" />
              <div className="h-3 w-32 rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="Admin dashboard metrics"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {cards.map(({ title, value, hint, icon: Icon }) => (
        <Card key={title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {title}
            </CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tabular-nums">{value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
