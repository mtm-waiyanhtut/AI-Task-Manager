import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useChatDrawer } from "./ChatDrawerProvider";
import { ChatMarkdownContent } from "./ChatMarkdownContent";

const PROMPT_POOL = [
  "What tasks are overdue or due soon?",
  "Summarize my high-priority tasks",
  "What am I currently working on?",
  "Which tasks are still in todo?",
  "What have I completed recently?",
  "Help me prioritize what to tackle next",
  "Do I have any deadlines this week?",
  "Give me a quick overview of my workload",
  "Which low-priority tasks are waiting?",
];

function pickRandomPrompts(pool: readonly string[], count = 3): string[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function AiChatDrawer() {
  const {
    isOpen,
    setIsOpen,
    messages,
    isLoadingHistory,
    isSending,
    isClearing,
    error,
    sendMessage,
    clearHistory,
  } = useChatDrawer();

  const [draft, setDraft] = useState("");
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>(() =>
    pickRandomPrompts(PROMPT_POOL, 3),
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Re-shuffle prompts whenever the drawer opens with an empty thread
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setSuggestedPrompts(pickRandomPrompts(PROMPT_POOL, 3));
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen]);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!draft.trim() || isSending) return;
    const text = draft;
    setDraft("");
    try {
      await sendMessage(text);
    } catch {
      setDraft(text);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b px-4 py-3 pr-12">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <SheetTitle className="text-base">Task Assistant</SheetTitle>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void clearHistory()}
              disabled={isClearing || isSending || messages.length === 0}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
            >
              {isClearing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Clear
            </Button>
          </div>
          <SheetDescription className="text-xs">
            Ask questions grounded in your tasks.
          </SheetDescription>
        </SheetHeader>

        {error && (
          <div className="mx-4 mt-3 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <ScrollArea className="min-h-0 flex-1 px-4 py-4">
          {isLoadingHistory ? (
            <div className="flex h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading conversation...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Bot className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">Ask about your tasks</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Check deadlines, priorities, or recent items without leaving
                your current page.
              </p>
              <div className="mt-4 flex w-full max-w-xs flex-col gap-2">
                {suggestedPrompts.map((prompt) => (
                  <Button
                    key={prompt}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSending}
                    onClick={() => void sendMessage(prompt)}
                    className="h-auto justify-start whitespace-normal px-3 py-2 text-left text-xs"
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";

                return (
                  <div
                    key={msg.id}
                    className={cx(
                      "flex gap-2.5",
                      isUser ? "justify-end" : "justify-start",
                    )}
                  >
                    {!isUser && (
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-muted">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div
                      className={cx(
                        "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                        isUser
                          ? "whitespace-pre-wrap break-words bg-primary text-primary-foreground"
                          : "border bg-muted/60 text-foreground",
                      )}
                    >
                      {isUser ? (
                        msg.content
                      ) : (
                        <ChatMarkdownContent content={msg.content} />
                      )}
                    </div>

                    {isUser && (
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-background">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  </div>
                  <span>Thinking...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="border-t bg-background p-3"
        >
          <div className="flex items-end gap-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your tasks..."
              disabled={isSending || isClearing}
              rows={2}
              className="max-h-32 min-h-[44px] resize-none text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || isSending || isClearing}
              aria-label="Send message"
              className="h-10 w-10 shrink-0"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Press Enter to send, Shift+Enter for a new line.
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}
