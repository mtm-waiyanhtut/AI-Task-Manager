import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toast";
import { ChatDrawerProvider } from "@/features/chat";
import { AuthProvider } from "@/store/authStore";
import { ThemeProvider } from "@/store/themeStore";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ChatDrawerProvider>{children}</ChatDrawerProvider>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
