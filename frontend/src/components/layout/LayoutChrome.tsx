import { LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/button";
import { ChatDrawerTrigger } from "@/features/chat";
import { cx } from "./navConfig";

export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      Skip to main content
    </a>
  );
}

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      <div className="animate-atelier-gentle absolute -top-24 -left-16 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/15" />
      <div className="animate-atelier-medium absolute top-24 right-[10%] h-72 w-72 rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-400/10" />
      <div className="animate-atelier-slow absolute bottom-8 left-[25%] h-72 w-72 rounded-full bg-violet-200/35 blur-3xl dark:bg-violet-400/10" />
    </div>
  );
}

interface SessionActionsProps {
  email?: string | null;
  onLogout: () => void;
  layout?: "topbar-desktop" | "topbar-mobile" | "sidebar";
}

export function SessionActions({
  email,
  onLogout,
  layout = "topbar-desktop",
}: SessionActionsProps) {
  const isMobileTop = layout === "topbar-mobile";
  const isSidebar = layout === "sidebar";

  return (
    <div
      className={cx(
        isSidebar
          ? "flex flex-col gap-2"
          : "flex shrink-0 items-center gap-1.5 md:gap-2",
      )}
    >
      {layout === "topbar-desktop" && email && (
        <>
          <span
            title={email}
            className="glass-pill hidden max-w-[190px] truncate rounded-full px-3 py-1 text-xs text-muted-foreground xl:inline-block"
          >
            {email}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-border/60 xl:inline-block"
          />
        </>
      )}

      {isSidebar && email && (
        <div
          title={email}
          className="glass-pill truncate rounded-xl px-3 py-2 text-xs text-muted-foreground"
        >
          {email}
        </div>
      )}

      <div
        className={cx(
          "flex items-center",
          isSidebar ? "justify-between gap-1.5" : "gap-1 md:gap-1.5",
        )}
      >
        <ChatDrawerTrigger />
        <ThemeToggle />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onLogout}
          aria-label={isMobileTop ? "Sign out" : undefined}
          className={cx(
            "rounded-xl text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            isMobileTop ? "px-2.5" : "gap-1.5 px-3",
            isSidebar && "flex-1 justify-start",
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isMobileTop && <span>Sign out</span>}
        </Button>
      </div>
    </div>
  );
}
