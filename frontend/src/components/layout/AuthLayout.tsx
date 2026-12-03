import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { HeroCharacterStage } from "@/features/authentication/components/HeroCharacterStage";
import { APP_CONFIG } from "@/utils/constants";

interface AuthLayoutProps {
  mode: "login" | "register";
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
      {/* Ambient pastel color washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-atelier-gentle absolute -top-24 -left-16 h-[26rem] w-[26rem] rounded-full bg-sky-300/35 blur-3xl dark:bg-sky-500/20" />
        <div className="animate-atelier-medium absolute top-12 right-[12%] h-72 w-72 rounded-full bg-amber-200/45 blur-3xl dark:bg-amber-400/15" />
        <div className="animate-atelier-slow absolute bottom-8 left-[22%] h-72 w-72 rounded-full bg-violet-200/45 blur-3xl dark:bg-violet-400/15" />
        <div className="animate-atelier-gentle absolute -bottom-24 right-8 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-400/15 [animation-delay:-3s]" />
      </div>

      {/* Apple-style frosted glass top bar */}
      <header className="glass-topbar sticky top-0 z-30 shrink-0">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
          <span className="text-lg font-semibold tracking-tight">
            {APP_CONFIG.name}
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Main welcome hero + auth card */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 py-6 sm:px-8 lg:min-h-0 lg:grid-cols-12 lg:py-6">
        <section className="hidden space-y-3 lg:col-span-7 lg:block">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            {APP_CONFIG.tagline}
          </p>

          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
            {headline}
          </h1>

          <p className="max-w-md text-sm text-muted-foreground sm:text-base">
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
