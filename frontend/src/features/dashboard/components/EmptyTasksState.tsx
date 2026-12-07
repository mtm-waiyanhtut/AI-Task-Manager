import { useNavigate } from "react-router-dom";
import { ArrowRight, Inbox, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface EmptyTasksStateProps {
  onCreateTask?: () => void;
}

export function EmptyTasksState({ onCreateTask }: EmptyTasksStateProps) {
  const navigate = useNavigate();

  return (
    <Card className="glass-panel rounded-3xl px-6 py-8 sm:px-10 sm:py-9">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 text-muted-foreground">
          <Inbox className="h-6 w-6" />
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground/75 sm:text-3xl">
          No tasks yet
        </h2>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Create your first task to track progress and unlock AI search.
        </p>

        <div className="mt-5 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => onCreateTask?.()}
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
        </div>
      </div>
    </Card>
  );
}
