import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type { SemanticSearchResponse } from "../types/search.types";

export interface SemanticSearchParams {
  q: string;
  limit?: number;
}

export const searchService = {
  async semanticSearch({
    q,
    limit = 10,
  }: SemanticSearchParams): Promise<SemanticSearchResponse> {
    const trimmedQuery = q.trim();
    const { data } = await apiClient.get<SemanticSearchResponse>(
      API_ENDPOINTS.tasks.semanticSearch,
      {
        params: {
          q: trimmedQuery,
          limit,
        },
      },
    );
    return data;
  },
};
