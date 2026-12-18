import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/store/authStore";
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from "@/features/authentication";
import { DashboardPage } from "@/features/dashboard";
import { TasksPage } from "@/features/tasks";
import { SemanticSearchPage } from "@/features/search";
import { AdminPage, isAdminRole } from "@/features/admin";

function SessionLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
      Loading session...
    </div>
  );
}

interface SessionGuardProps {
  children: ReactNode;
  requireAdmin?: boolean;
  fallbackWhileLoading?: ReactNode;
}

function SessionGuard({
  children,
  requireAdmin = false,
  fallbackWhileLoading = <SessionLoadingScreen />,
}: SessionGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <>{fallbackWhileLoading}</>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdminRole(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  return <SessionGuard>{children}</SessionGuard>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  return <SessionGuard requireAdmin>{children}</SessionGuard>;
}

function PublicGuestRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/login"
          element={
            <PublicGuestRoute>
              <LoginPage />
            </PublicGuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicGuestRoute>
              <RegisterPage />
            </PublicGuestRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicGuestRoute>
              <ForgotPasswordPage />
            </PublicGuestRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicGuestRoute>
              <ResetPasswordPage />
            </PublicGuestRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <TasksPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SemanticSearchPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <MainLayout>
                <AdminPage />
              </MainLayout>
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
