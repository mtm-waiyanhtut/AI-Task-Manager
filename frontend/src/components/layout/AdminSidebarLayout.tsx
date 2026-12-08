import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogOut, Menu, ShieldCheck, UserX, X } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/button";
import { DeactivateAccountModal } from "../common/DeactivateAccountModal";
import { ChatDrawerTrigger } from "@/features/chat";
import { useSelfDeactivate } from "@/hooks/useSelfDeactivate";
import { APP_CONFIG } from "@/utils/constants";
import { AmbientBackdrop, SkipToContent } from "./LayoutChrome";
import { cx, getNavItems } from "./navConfig";

interface AdminSidebarLayoutProps {
  children: ReactNode;
  email?: string | null;
  onLogout: () => void;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const items = getNavItems(true);

  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
        Workspace
      </p>
      <nav
        aria-label="Admin sidebar navigation"
        className="flex flex-col gap-1"
      >
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function SidebarContent({
  email,
  onLogout,
  onOpenDeactivate,
  onNavigate,
  onCloseMobile,
}: {
  email?: string | null;
  onLogout: () => void;
  onOpenDeactivate: () => void;
  onNavigate?: () => void;
  onCloseMobile?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand header */}
        <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
          <Link
            to="/admin"
            onClick={onNavigate}
            className="flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-85"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="truncate text-base font-semibold tracking-tight">
              {APP_CONFIG.name}
            </span>
          </Link>

          {onCloseMobile && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded-xl text-muted-foreground hover:text-foreground md:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Primary navigation */}
        <SidebarNav onNavigate={onNavigate} />

        {/* Account management */}
        <div className="space-y-1 border-t border-border/60 pt-4">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
            Account
          </p>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              onOpenDeactivate();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <UserX className="h-4 w-4 shrink-0" />
            <span className="truncate">Deactivate account</span>
          </button>
        </div>
      </div>

      {/* Bottom identity + utility dock */}
      <div className="space-y-2.5 border-t border-border/60 pt-3.5">
        <div className="rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">
              Admin
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
          {email && (
            <p
              title={email}
              className="mt-1 truncate text-xs font-medium text-foreground/90"
            >
              {email}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            <ChatDrawerTrigger />
            <ThemeToggle />
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="h-8 gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent/70 hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebarLayout({
  children,
  email,
  onLogout,
}: AdminSidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const selfDeactivate = useSelfDeactivate();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/20">
      <SkipToContent />
      <AmbientBackdrop />

      {/* Mobile left drawer button (no top bar) */}
      <div className="fixed top-4 left-4 z-30 md:hidden">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
          className="glass-topbar h-10 w-10 rounded-xl shadow-sm"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </div>

      {/* Mobile slide-over left sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            aria-label="Dismiss sidebar backdrop"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-background/60 backdrop-blur-xs"
          />
          <aside className="glass-topbar relative z-10 h-full w-68 max-w-[82vw] rounded-r-2xl border-r border-border/60">
            <SidebarContent
              email={email}
              onLogout={onLogout}
              onOpenDeactivate={selfDeactivate.openModal}
              onNavigate={() => setMobileOpen(false)}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Desktop fixed left sidebar */}
      <aside className="glass-topbar fixed inset-y-4 left-4 z-30 hidden w-68 rounded-2xl border border-border/60 md:block">
        <SidebarContent
          email={email}
          onLogout={onLogout}
          onOpenDeactivate={selfDeactivate.openModal}
        />
      </aside>

      {/* Main workspace content offset by left sidebar on desktop */}
      <main
        id="main-content"
        className="relative z-10 px-6 pt-16 pb-10 sm:px-8 md:pl-80 md:pt-8"
      >
        <div className="mx-auto max-w-6xl animate-atelier-enter">
          {children}
        </div>
      </main>

      <DeactivateAccountModal
        open={selfDeactivate.isOpen}
        userEmail={email}
        isSubmitting={selfDeactivate.isSubmitting}
        error={selfDeactivate.error}
        onClose={selfDeactivate.closeModal}
        onConfirm={() =>
          selfDeactivate.confirmDeactivate(() => setMobileOpen(false))
        }
      />
    </div>
  );
}
