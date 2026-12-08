import { RefreshCw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/authStore";
import { AdminStatsGrid } from "../components/AdminStatsGrid";
import { AdminUsersTable } from "../components/AdminUsersTable";
import { AdminUsersToolbar } from "../components/AdminUsersToolbar";
import { useAdminData } from "../hooks/useAdminData";

export function AdminPage() {
  const { user } = useAuth();
  const {
    metrics,
    filteredUsersCount,
    paginatedUsers,
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    pageSize,
    searchQuery,
    roleFilter,
    statusFilter,
    isLoading,
    error,
    clearingUserId,
    togglingUserId,
    setPage,
    setSearchQuery,
    setRoleFilter,
    setStatusFilter,
    setPageSize,
    refresh,
    clearUserChat,
    toggleUserActive,
  } = useAdminData();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Monitor system metrics, filter user accounts, manage activation
            status, and clear chat threads.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="w-fit gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <AdminStatsGrid metrics={metrics} isLoading={isLoading} />

      <AdminUsersToolbar
        searchQuery={searchQuery}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        pageSize={pageSize}
        onSearchChange={setSearchQuery}
        onRoleFilterChange={setRoleFilter}
        onStatusFilterChange={setStatusFilter}
        onPageSizeChange={setPageSize}
      />

      <AdminUsersTable
        users={paginatedUsers}
        totalFilteredCount={filteredUsersCount}
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIndex}
        endIndex={endIndex}
        currentUserId={user?.id}
        isLoading={isLoading}
        clearingUserId={clearingUserId}
        togglingUserId={togglingUserId}
        onPageChange={setPage}
        onClearUserChat={clearUserChat}
        onToggleUserActive={toggleUserActive}
      />
    </div>
  );
}
