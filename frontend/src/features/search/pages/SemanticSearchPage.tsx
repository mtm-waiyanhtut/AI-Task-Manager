import { useState, type FormEvent } from "react";
import { AlertCircle, RefreshCw, Search, Sparkles } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TaskFormModal } from "@/features/tasks/components/TaskFormModal";
import type { Task } from "@/features/tasks/types/task.types";
import { SemanticResultCard } from "../components/SemanticResultCard";
import { useSemanticSearch } from "../hooks/useSemanticSearch";
import { shouldCelebrateMatch } from "../utils/searchThreshold";

const EXAMPLE_PROMPTS = [
  "urgent tasks due this week",
  "shopping and errands",
  "weekly planning and follow-ups",
];

export function SemanticSearchPage() {
  const {
    query,
    setQuery,
    submittedQuery,
    limit,
    setLimit,
    results,
    celebrationThreshold,
    searchCount,
    hasSearched,
    isLoading,
    isSubmitting,
    error,
    executeSearch,
    refreshResults,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useSemanticSearch();

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await executeSearch(query, limit);
  };

  const handleExampleClick = async (promptText: string) => {
    setQuery(promptText);
    await executeSearch(promptText, limit);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Semantic Search
            </h1>
            <p className="text-sm text-muted-foreground">
              Find tasks by meaning and context using vector embeddings.
            </p>
          </div>

          {hasSearched && submittedQuery && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void refreshResults()}
              disabled={isLoading}
              aria-label="Refresh search results"
              className="glass-pill h-10 w-10 rounded-xl"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
          )}
        </div>

        {/* Search Form */}
        <Card className="glass-panel rounded-2xl p-4 sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="semantic-query">Search by meaning</Label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="semantic-query"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. tasks due this week or appointments..."
                    className="h-11 rounded-xl bg-background/70 pl-9"
                  />
                </div>
              </div>

              <div className="w-full space-y-1.5 sm:w-32">
                <Label htmlFor="semantic-limit">Max results</Label>
                <select
                  id="semantic-limit"
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-input bg-background/70 px-3 text-sm outline-none focus:border-primary"
                >
                  <option value={5}>5 results</option>
                  <option value={10}>10 results</option>
                  <option value={20}>20 results</option>
                  <option value={30}>30 results</option>
                </select>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="h-11 gap-2 rounded-xl px-5 sm:shrink-0"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isLoading ? "Searching..." : "Search"}</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs text-muted-foreground">Try:</span>
              {EXAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void handleExampleClick(sample)}
                  disabled={isLoading}
                  className="rounded-full border border-border/70 bg-foreground/5 px-3 py-1 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                >
                  {sample}
                </button>
              ))}
            </div>
          </form>
        </Card>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-3" aria-live="polite">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-52 animate-pulse rounded bg-foreground/15" />
                    <div className="h-3 w-80 animate-pulse rounded bg-foreground/10" />
                  </div>
                  <div className="h-7 w-24 animate-pulse rounded-full bg-foreground/10" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <Card className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl border-destructive/40 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-destructive">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            {submittedQuery && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refreshResults()}
                className="rounded-xl"
              >
                Retry
              </Button>
            )}
          </Card>
        )}

        {/* Results Summary & List */}
        {!isLoading && !error && hasSearched && results.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
              <span>
                Showing {results.length}{" "}
                {results.length === 1 ? "match" : "matches"} for &ldquo;
                {submittedQuery}&rdquo;
              </span>
            </div>

            {results.map((item) => (
              <SemanticResultCard
                key={`${searchCount}-${item.task.id}`}
                item={item}
                isCelebrating={shouldCelebrateMatch(
                  item.score,
                  celebrationThreshold,
                )}
                onToggleComplete={(task) => void toggleComplete(task)}
                onEdit={(task) => setEditingTask(task)}
                onDelete={(id) => void deleteTask(id)}
              />
            ))}
          </div>
        )}

        {/* Empty State after Search */}
        {!isLoading && !error && hasSearched && results.length === 0 && (
          <Card className="glass-panel rounded-3xl px-6 py-9 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground/5 text-muted-foreground">
                <Search className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-foreground/75">
                No matching tasks found
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                No tasks closely matched &ldquo;{submittedQuery}&rdquo;. Try
                rephrasing with different keywords or concepts.
              </p>
            </div>
          </Card>
        )}

        {/* Initial Prompt State */}
        {!isLoading && !error && !hasSearched && (
          <Card className="glass-panel rounded-3xl px-6 py-9 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-foreground/85">
                Search by intent, not just exact words
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter a natural language phrase above to find relevant tasks
                across titles, descriptions, tags, and statuses.
              </p>
            </div>
          </Card>
        )}
      </div>

      <TaskFormModal
        open={Boolean(editingTask)}
        initialTask={editingTask}
        isSubmitting={isSubmitting}
        onClose={() => setEditingTask(null)}
        onSubmit={(payload) =>
          editingTask ? updateTask(editingTask.id, payload) : Promise.resolve()
        }
      />
    </MainLayout>
  );
}
