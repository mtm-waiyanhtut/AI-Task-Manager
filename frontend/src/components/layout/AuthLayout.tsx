import type { ReactNode } from "react";
import { CheckSquare } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { HeroCharacterStage } from "@/features/authentication";
import { APP_CONFIG } from "@/utils/constants";
import { AmbientBackdrop } from "./LayoutChrome";

export type AuthLayoutMode =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password";

interface AuthLayoutProps {
  mode: AuthLayoutMode;
  headline: string;
  subheadline: string;
  children: ReactNode;
}

export function AuthLayout({
  mode,
  headline,
  subheadline,
  children,
}: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground selection:bg-primary/20 lg:h-screen lg:overflow-hidden">
      <AmbientBackdrop />

      <header className="glass-topbar sticky top-0 z-30 shrink-0 border-b border-border/50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20">
              <CheckSquare className="h-4 w-4" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              {APP_CONFIG.name}
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 py-6 sm:px-8 lg:min-h-0 lg:grid-cols-12 lg:py-6">
        <section className="hidden space-y-3.5 lg:col-span-7 lg:block">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            {APP_CONFIG.tagline}
          </p>

          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
            {headline}
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subheadline}
          </p>

          <HeroCharacterStage />
        </section>

        <section className="mx-auto w-full max-w-md lg:col-span-5">
          <div key={mode} className="animate-atelier-enter">
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}
