import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, CheckSquare, Sparkles, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/authStore";
import { APP_CONFIG } from "@/utils/constants";

interface MainLayoutProps {
  children: ReactNode;
}

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/search", label: "Semantic Search", icon: Sparkles },
];

export function MainLayout({ children }: MainLayoutProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/20">
      {/* Ambient soft pastel color washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-atelier-gentle absolute -top-24 -left-16 h-[24rem] w-[24rem] rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/15" />
        <div className="animate-atelier-medium absolute top-24 right-[10%] h-72 w-72 rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-400/10" />
        <div className="animate-atelier-slow absolute bottom-8 left-[25%] h-72 w-72 rounded-full bg-violet-200/35 blur-3xl dark:bg-violet-400/10" />
      </div>

      {/* Mobile top bar: scrolls away normally (not fixed/sticky on mobile) */}
      <header className="relative z-20 px-4 pt-3 md:hidden">
        <div className="glass-topbar mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl px-4">
          <span className="truncate text-base font-semibold tracking-tight">
            {APP_CONFIG.name}
          </span>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              aria-label="Sign out"
              className="gap-1.5 rounded-xl px-2.5 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Desktop floating top bar: follows scroll on md+ */}
      <header className="pointer-events-none fixed inset-x-0 top-4 z-30 hidden px-8 md:block">
        <div className="glass-topbar pointer-events-auto mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 rounded-2xl px-6">
          <div className="flex items-center gap-6">
            <span className="text-lg font-semibold tracking-tight">
              {APP_CONFIG.name}
            </span>

            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-1.5"
            >
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.email && (
              <span className="glass-pill rounded-full px-3 py-1 text-xs text-muted-foreground">
                {user.email}
              </span>
            )}
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main workspace content */}
      <main className="relative z-10 mx-auto max-w-6xl px-6 pt-5 pb-24 sm:px-8 md:pt-24 md:pb-10">
        <div className="animate-atelier-enter">{children}</div>
      </main>

      {/* Mobile floating bottom nav dock: follows scroll */}
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-30 px-4 md:hidden"
      >
        <div className="glass-topbar pointer-events-auto mx-auto flex max-w-md items-center gap-1.5 rounded-2xl p-1.5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                }`
              }
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
