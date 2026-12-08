import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatDrawer } from "./ChatDrawerProvider";

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function ChatDrawerTrigger() {
  const { toggleDrawer, isOpen } = useChatDrawer();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleDrawer}
      aria-expanded={isOpen}
      aria-label="Toggle AI Chat"
      className={cx(
        "gap-1.5 rounded-xl px-2.5 md:px-3",
        isOpen
          ? "bg-accent text-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
    >
      <Sparkles className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">AI Chat</span>
    </Button>
  );
}
