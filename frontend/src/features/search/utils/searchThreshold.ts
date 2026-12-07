import type { SemanticSearchResultItem } from "../types/search.types";

export const MIN_CELEBRATION_THRESHOLD = 0.3;
export const DEFAULT_DYNAMIC_SPREAD = 0.12;

export function computeCelebrationThreshold(
  items: SemanticSearchResultItem[],
  spread: number = DEFAULT_DYNAMIC_SPREAD,
): number {
  if (items.length === 0) {
    return MIN_CELEBRATION_THRESHOLD;
  }

  const highestScore = Math.max(...items.map((item) => item.score));
  return Math.max(MIN_CELEBRATION_THRESHOLD, highestScore - spread);
}

export function shouldCelebrateMatch(
  score: number,
  threshold: number,
): boolean {
  return score >= MIN_CELEBRATION_THRESHOLD && score >= threshold;
}
