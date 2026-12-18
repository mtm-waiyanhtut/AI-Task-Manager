import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { CheckSquare, ChevronDown, LogOut, UserX } from "lucide-react";
import { DeactivateAccountModal } from "@/components/common/DeactivateAccountModal";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ChatDrawerTrigger } from "@/features/chat";
import { useSelfDeactivate } from "@/hooks/useSelfDeactivate";
import { APP_CONFIG } from "@/utils/constants";
import { AmbientBackdrop, SkipToContent } from "./LayoutChrome";
import { cx, getNavItems } from "./navConfig";

interface UserTopBarLayoutProps {
  children: ReactNode;
  email?: string | null;
  onLogout: () => void;
}

function TopBarNav({ variant }: { variant: "desktop" | "mobile" }) {
  const isMobile = variant === "mobile";
  const items = getNavItems(false);

  return (
    <nav
      aria-label={isMobile ? "Mobile navigation" : "Primary navigation"}
      className={cx(
        "flex items-center",
        isMobile
          ? "w-full gap-1"
          : "gap-1 rounded-xl border border-border/50 bg-muted/45 p-1",
      )}
    >
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cx(
              "inline-flex items-center font-medium transition-all",
              isMobile
                ? "flex-1 justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs"
                : "gap-2 rounded-lg px-3.5 py-1.5 text-sm",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
            )
          }
        >
          <Icon
            className={cx("shrink-0", isMobile ? "h-3.5 w-3.5" : "h-4 w-4")}
          />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function AccountMenu({
  email,
  onLogout,
  onOpenDeactivate,
}: {
  email?: string | null;
  onLogout: () => void;
  onOpenDeactivate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const initial = (email?.trim()?.[0] ?? "U").toUpperCase();
  const displayName = email ? email.split("@")[0] : "Account";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-[11px] font-semibold text-primary">
          {initial}
        </span>
        <span className="hidden max-w-[120px] truncate lg:inline">
          {displayName}
        </span>
        <ChevronDown
          className={cx(
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 origin-top-right rounded-2xl border border-border/70 bg-popover p-1.5 text-popover-foreground shadow-lg"
        >
          {email && (
            <div className="border-b border-border/60 px-3 py-2">
              <p className="text-[11px] font-medium text-muted-foreground">
                Signed in as
              </p>
              <p
                title={email}
                className="mt-0.5 truncate text-xs font-medium text-foreground"
              >
                {email}
              </p>
            </div>
          )}

          <div className="space-y-0.5 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenDeactivate();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <UserX className="h-3.5 w-3.5 shrink-0" />
              <span>Deactivate account</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function UserTopBarLayout({
  children,
  email,
  onLogout,
}: UserTopBarLayoutProps) {
  const selfDeactivate = useSelfDeactivate();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/20">
      <SkipToContent />
      <AmbientBackdrop />

      {/* Mobile top bar */}
      <header className="relative z-20 px-4 pt-3 md:hidden">
        <div className="glass-topbar mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-2xl px-3.5">
          <Link
            to="/dashboard"
            className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight transition-opacity hover:opacity-80"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <CheckSquare className="h-3.5 w-3.5" />
            </span>
            <span className="truncate">{APP_CONFIG.name}</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <ChatDrawerTrigger />
            <ThemeToggle />
            <AccountMenu
              email={email}
              onLogout={onLogout}
              onOpenDeactivate={selfDeactivate.openModal}
            />
          </div>
        </div>
      </header>

      {/* Desktop floating top bar */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-30 hidden px-8 md:block">
        <div className="glass-topbar pointer-events-auto mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-2xl px-5">
          {/* Left: Brand */}
          <div className="flex min-w-0 items-center">
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 text-base font-semibold tracking-tight transition-opacity hover:opacity-85"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20">
                <CheckSquare className="h-4 w-4" />
              </span>
              <span className="truncate">{APP_CONFIG.name}</span>
            </Link>
          </div>

          {/* Center: Segmented Navigation */}
          <TopBarNav variant="desktop" />

          {/* Right: Utilities & Account Menu */}
          <div className="flex items-center justify-end gap-1.5">
            <ChatDrawerTrigger />
            <ThemeToggle />
            <AccountMenu
              email={email}
              onLogout={onLogout}
              onOpenDeactivate={selfDeactivate.openModal}
            />
          </div>
        </div>
      </header>

      {/* Main workspace content */}
      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-6xl px-6 pt-5 pb-24 sm:px-8 md:pt-25 md:pb-10"
      >
        <div className="animate-atelier-enter">{children}</div>
      </main>

      {/* Mobile floating bottom nav dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <div className="glass-topbar pointer-events-auto mx-auto flex max-w-md items-center rounded-2xl p-1.5">
          <TopBarNav variant="mobile" />
        </div>
      </div>

      <DeactivateAccountModal
        open={selfDeactivate.isOpen}
        userEmail={email}
        isSubmitting={selfDeactivate.isSubmitting}
        error={selfDeactivate.error}
        onClose={selfDeactivate.closeModal}
        onConfirm={() => selfDeactivate.confirmDeactivate()}
      />
    </div>
  );
}
