export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: number;
  user_id: number;
  role: ChatRole;
  content: string;
  retrieved_task_ids: number[];
  created_at?: string;
}

export interface ChatMessagesResponse {
  messages: ChatMessage[];
  count: number;
}

export interface SendChatMessageResponse {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  retrieved_task_ids: number[];
}

export interface ClearChatResponse {
  deleted_count: number;
  message?: string;
}
