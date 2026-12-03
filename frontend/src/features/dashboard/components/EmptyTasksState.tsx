import { useNavigate } from "react-router-dom";
import { ArrowRight, Inbox, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function EmptyTasksState() {
  const navigate = useNavigate();

  return (
    <Card className="glass-panel rounded-3xl p-8 sm:p-10">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/20 text-sky-700 dark:text-sky-300">
          <Inbox className="h-7 w-7" />
        </div>

        <CardHeader className="space-y-2 p-0">
          <CardTitle className="text-xl font-semibold tracking-tight">
            No tasks yet
          </CardTitle>
          <CardDescription className="text-sm">
            Your workspace is clean. Create your first task to start tracking
            progress, priorities, and semantic search matches.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex w-full flex-col gap-3 p-0 pt-6 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => navigate("/tasks")}
            className="h-10 gap-2 rounded-xl px-5"
          >
            <Plus className="h-4 w-4" />
            <span>Create first task</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/search")}
            className="glass-pill h-10 gap-2 rounded-xl px-4"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Semantic Search</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardContent>
      </div>
    </Card>
  );
}
