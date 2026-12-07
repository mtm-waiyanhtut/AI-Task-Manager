import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import { TaskItemCard } from "@/features/tasks/components/TaskItemCard";
import type { Task } from "@/features/tasks/types/task.types";
import type { SemanticSearchResultItem } from "../types/search.types";

const CONFETTI_BURST = [
  {
    tx: "-18px",
    ty: "-18px",
    rot: "-120deg",
    color: "bg-amber-400",
    top: "4px",
    left: "6px",
    size: "h-2 w-2",
  },
  {
    tx: "18px",
    ty: "-20px",
    rot: "145deg",
    color: "bg-pink-400",
    top: "2px",
    right: "8px",
    size: "h-2 w-2",
  },
  {
    tx: "-22px",
    ty: "6px",
    rot: "-85deg",
    color: "bg-sky-400",
    bottom: "4px",
    left: "4px",
    size: "h-1.5 w-1.5 rounded-full",
  },
  {
    tx: "22px",
    ty: "4px",
    rot: "110deg",
    color: "bg-emerald-400",
    bottom: "4px",
    right: "4px",
    size: "h-1.5 w-1.5 rounded-full",
  },
  {
    tx: "0px",
    ty: "-24px",
    rot: "180deg",
    color: "bg-violet-400",
    top: "0px",
    left: "50%",
    size: "h-2 w-1.5",
  },
];

interface SemanticResultCardProps {
  item: SemanticSearchResultItem;
  isCelebrating?: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

export function SemanticResultCard({
  item,
  isCelebrating = false,
  onToggleComplete,
  onEdit,
  onDelete,
}: SemanticResultCardProps) {
  const { task, score } = item;
  const matchPercent = Math.round(Math.max(0, Math.min(1, score)) * 100);

  const searchBadges = (
    <>
      <span
        title={`Cosine similarity score: ${score.toFixed(4)}`}
        className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
      >
        <Sparkles className="h-3 w-3" />
        <span>{matchPercent}% match</span>
      </span>

      {isCelebrating && (
        <span className="relative inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400/25 via-pink-400/20 to-sky-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>Strong match</span>

          {CONFETTI_BURST.map((piece, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={
                {
                  "--tx": piece.tx,
                  "--ty": piece.ty,
                  "--rot": piece.rot,
                  top: piece.top,
                  right: piece.right,
                  bottom: piece.bottom,
                  left: piece.left,
                } as CSSProperties
              }
              className={`festival-confetti-piece ${piece.color} ${piece.size}`}
            />
          ))}
        </span>
      )}
    </>
  );

  return (
    <TaskItemCard
      task={task}
      extraBadges={searchBadges}
      cardClassName={
        isCelebrating
          ? "festival-winner-card border-amber-400/50 ring-1 ring-amber-400/25 dark:border-amber-300/40"
          : undefined
      }
      onToggleComplete={onToggleComplete}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}
