import { useCallback, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { isAdminRole } from "@/features/admin";
import { useAuth } from "@/store/authStore";
import { AdminSidebarLayout } from "./AdminSidebarLayout";
import { UserTopBarLayout } from "./UserTopBarLayout";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = isAdminRole(user);

  const handleLogout = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  if (isAdmin) {
    return (
      <AdminSidebarLayout email={user?.email} onLogout={handleLogout}>
        {children}
      </AdminSidebarLayout>
    );
  }

  return (
    <UserTopBarLayout email={user?.email} onLogout={handleLogout}>
      {children}
    </UserTopBarLayout>
  );
}
