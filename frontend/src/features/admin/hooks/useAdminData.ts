import { useCallback, useEffect, useMemo, useState } from "react";
import { normalizeApiError } from "@/services/api/errorHandler";
import { adminService } from "../services/admin.service";
import type {
  AdminRoleFilter,
  AdminStats,
  AdminStatusFilter,
  AdminUserSummary,
} from "../types/admin.types";
import {
  computeDashboardMetrics,
  filterAdminUsers,
  paginateItems,
} from "../utils/adminMetrics";
import { useAdminMutations } from "./useAdminMutations";

export function useAdminData() {
  const [stats, setStats] = useState<AdminStats>({});
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminRoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsData, usersData] = await Promise.all([
        adminService.getStats(),
        adminService.listUsers(),
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      setError(normalizeApiError(err).message || "Failed to load admin data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const { clearingUserId, togglingUserId, clearUserChat, toggleUserActive } =
    useAdminMutations(refresh);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleRoleFilterChange = useCallback((value: AdminRoleFilter) => {
    setRoleFilter(value);
    setPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value: AdminStatusFilter) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const handlePageSizeChange = useCallback((value: number) => {
    setPageSize(value);
    setPage(1);
  }, []);

  const metrics = useMemo(
    () => computeDashboardMetrics(stats, users),
    [stats, users],
  );

  const filteredUsers = useMemo(
    () => filterAdminUsers(users, searchQuery, roleFilter, statusFilter),
    [users, searchQuery, roleFilter, statusFilter],
  );

  const pagination = useMemo(
    () => paginateItems(filteredUsers, page, pageSize),
    [filteredUsers, page, pageSize],
  );

  return {
    stats,
    users,
    metrics,
    filteredUsersCount: filteredUsers.length,
    paginatedUsers: pagination.pageItems,
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    startIndex: pagination.startIndex,
    endIndex: pagination.endIndex,
    pageSize,
    searchQuery,
    roleFilter,
    statusFilter,
    isLoading,
    error,
    clearingUserId,
    togglingUserId,
    setPage,
    setSearchQuery: handleSearchChange,
    setRoleFilter: handleRoleFilterChange,
    setStatusFilter: handleStatusFilterChange,
    setPageSize: handlePageSizeChange,
    refresh,
    clearUserChat,
    toggleUserActive,
  };
}
