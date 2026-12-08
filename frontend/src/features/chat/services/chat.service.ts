import { API_ENDPOINTS } from "@/services/api/endpoints";
import { apiClient } from "@/services/api/client";
import type { ApiErrorPayload } from "@/services/api/errorHandler";
import type {
  ChatMessagesResponse,
  ClearChatResponse,
  SendChatMessageResponse,
} from "../types/chat.types";

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    return String((err as ApiErrorPayload).message || fallback);
  }
  if (err instanceof Error) {
    return err.message;
  }
  return fallback;
}

export const chatService = {
  async getMessages(limit = 100): Promise<ChatMessagesResponse> {
    try {
      const { data } = await apiClient.get<ChatMessagesResponse>(
        API_ENDPOINTS.chat.messages,
        { params: { limit } },
      );
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to load chat history"));
    }
  },

  async sendMessage(message: string): Promise<SendChatMessageResponse> {
    try {
      const { data } = await apiClient.post<SendChatMessageResponse>(
        API_ENDPOINTS.chat.messages,
        { message },
      );
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to send message"));
    }
  },

  async clearMessages(): Promise<ClearChatResponse> {
    try {
      const { data } = await apiClient.delete<ClearChatResponse>(
        API_ENDPOINTS.chat.messages,
      );
      return data;
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to clear chat"));
    }
  },
};
