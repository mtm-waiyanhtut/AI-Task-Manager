import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function DashboardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard statistics"
      className="space-y-7"
    >
      {/* Top 4 KPI card skeletons */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="glass-panel rounded-3xl p-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 pb-4">
              <div className="h-4 w-24 animate-pulse rounded-lg bg-foreground/10" />
              <div className="h-9 w-9 animate-pulse rounded-2xl bg-foreground/10" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-9 w-16 animate-pulse rounded-xl bg-foreground/15" />
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Bottom breakdown + quick actions skeletons */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between p-0 pb-6">
            <div className="space-y-2">
              <div className="h-5 w-36 animate-pulse rounded-lg bg-foreground/15" />
              <div className="h-4 w-56 animate-pulse rounded-lg bg-foreground/10" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-foreground/10" />
          </CardHeader>
          <CardContent className="space-y-5 p-0">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-20 animate-pulse rounded bg-foreground/10" />
                  <div className="h-4 w-14 animate-pulse rounded bg-foreground/10" />
                </div>
                <div className="h-2.5 w-full animate-pulse rounded-full bg-foreground/10" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
          <div className="space-y-2.5">
            <div className="h-5 w-32 animate-pulse rounded-lg bg-foreground/15" />
            <div className="h-4 w-full animate-pulse rounded-lg bg-foreground/10" />
            <div className="h-4 w-3/4 animate-pulse rounded-lg bg-foreground/10" />
          </div>
          <div className="space-y-3 pt-6">
            <div className="h-10 w-full animate-pulse rounded-xl bg-foreground/10" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-foreground/15" />
          </div>
        </Card>
      </div>
    </div>
  );
}
