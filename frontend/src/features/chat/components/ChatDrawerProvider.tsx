import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/store/authStore";
import { chatService } from "../services/chat.service";
import type { ChatMessage } from "../types/chat.types";
import { AiChatDrawer } from "./AiChatDrawer";

interface ChatDrawerContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  messages: ChatMessage[];
  isLoadingHistory: boolean;
  isSending: boolean;
  isClearing: boolean;
  error: string | null;
  loadHistory: () => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const ChatDrawerContext = createContext<ChatDrawerContextValue | null>(null);

export function ChatDrawerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasLoadedRef = useRef(false);
  const isFetchingRef = useRef(false);

  // Reset cached chat state when user changes or logs out
  useEffect(() => {
    hasLoadedRef.current = false;
    isFetchingRef.current = false;
    setMessages([]);
    setError(null);
    if (!userId) {
      setIsOpen(false);
    }
  }, [userId]);

  const loadHistory = useCallback(async () => {
    if (!userId || isFetchingRef.current) return;

    isFetchingRef.current = true;
    setIsLoadingHistory(true);
    setError(null);
    try {
      const data = await chatService.getMessages(100);
      setMessages(data.messages ?? []);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load chat history",
      );
    } finally {
      isFetchingRef.current = false;
      setIsLoadingHistory(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isOpen && userId && !hasLoadedRef.current && !isFetchingRef.current) {
      void loadHistory();
    }
  }, [isOpen, userId, loadHistory]);

  const sendMessage = useCallback(async (rawContent: string) => {
    const trimmed = rawContent.trim();
    if (!trimmed) return;

    setIsSending(true);
    setError(null);
    try {
      const res = await chatService.sendMessage(trimmed);
      setMessages((prev) => [...prev, res.user_message, res.assistant_message]);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
      throw err;
    } finally {
      setIsSending(false);
    }
  }, []);

  const clearHistory = useCallback(async () => {
    setIsClearing(true);
    setError(null);
    try {
      await chatService.clearMessages();
      setMessages([]);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear chat");
    } finally {
      setIsClearing(false);
    }
  }, []);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);
  const toggleDrawer = useCallback(() => setIsOpen((prev) => !prev), []);

  return (
    <ChatDrawerContext.Provider
      value={{
        isOpen,
        setIsOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        messages,
        isLoadingHistory,
        isSending,
        isClearing,
        error,
        loadHistory,
        sendMessage,
        clearHistory,
      }}
    >
      {children}
      <AiChatDrawer />
    </ChatDrawerContext.Provider>
  );
}

export function useChatDrawer(): ChatDrawerContextValue {
  const ctx = useContext(ChatDrawerContext);
  if (!ctx) {
    throw new Error("useChatDrawer must be used within a ChatDrawerProvider");
  }
  return ctx;
}
