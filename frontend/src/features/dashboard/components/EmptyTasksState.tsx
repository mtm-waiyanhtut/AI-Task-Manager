import { Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface EmptyTasksStateProps {
  onCreateTask?: () => void;
}

export function EmptyTasksState({ onCreateTask }: EmptyTasksStateProps) {
  return (
    <Card className="glass-panel rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 text-muted-foreground">
          <Inbox className="h-6 w-6" />
        </div>

        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Workspace is empty
        </h2>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Create your first task to populate live telemetry and track execution
          progress.
        </p>

        <div className="mt-6">
          <Button
            type="button"
            onClick={() => onCreateTask?.()}
            className="h-10 gap-2 rounded-xl px-5"
          >
            <Plus className="h-4 w-4" />
            <span>Create first task</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
