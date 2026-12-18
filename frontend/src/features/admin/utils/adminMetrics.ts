import {
  isAdminRole,
  isUserActive,
  type AdminRoleFilter,
  type AdminStats,
  type AdminStatusFilter,
  type AdminUserSummary,
} from "../types/admin.types";

export interface DerivedAdminDashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminCount: number;
  totalTasks: number;
  totalMessages: number;
  activeRatePercent: number;
  avgTasksPerUser: string;
  avgMessagesPerUser: string;
}

export function getNormalizedRole(user: AdminUserSummary): "admin" | "user" {
  return isAdminRole(user) ? "admin" : "user";
}

/**
 * Admins cannot deactivate other admins.
 * Self-deactivation is handled via the dedicated self-deactivate flow.
 */
export function canAdminToggleUserStatus(
  targetUser: AdminUserSummary,
  currentUserId?: number | string | null,
): { allowed: boolean; reason?: string } {
  const isSelf =
    currentUserId !== undefined &&
    currentUserId !== null &&
    String(targetUser.id) === String(currentUserId);

  if (isSelf) {
    return {
      allowed: false,
      reason: "Use sidebar account settings to deactivate your own account.",
    };
  }

  if (isAdminRole(targetUser)) {
    return {
      allowed: false,
      reason: "Admins cannot deactivate other admin accounts.",
    };
  }

  return { allowed: true };
}

export function computeDashboardMetrics(
  stats: AdminStats,
  users: AdminUserSummary[],
): DerivedAdminDashboardMetrics {
  const derivedActiveFromList = users.filter((u) => isUserActive(u)).length;
  const derivedAdminFromList = users.filter((u) => isAdminRole(u)).length;
  const derivedTasksFromList = users.reduce(
    (sum, u) => sum + (typeof u.task_count === "number" ? u.task_count : 0),
    0,
  );
  const derivedMessagesFromList = users.reduce(
    (sum, u) =>
      sum +
      (typeof u.chat_message_count === "number" ? u.chat_message_count : 0),
    0,
  );

  const totalUsers =
    typeof stats.total_users === "number" ? stats.total_users : users.length;
  const activeUsers =
    typeof stats.active_users === "number"
      ? stats.active_users
      : users.length > 0
        ? derivedActiveFromList
        : 0;
  const inactiveUsers =
    typeof stats.inactive_users === "number"
      ? stats.inactive_users
      : Math.max(0, totalUsers - activeUsers);

  const totalTasks =
    typeof stats.total_tasks === "number"
      ? stats.total_tasks
      : derivedTasksFromList;
  const totalMessages =
    typeof stats.total_chat_messages === "number"
      ? stats.total_chat_messages
      : derivedMessagesFromList;

  const activeRatePercent =
    totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;

  const avgTasksPerUser =
    totalUsers > 0 ? (totalTasks / totalUsers).toFixed(1) : "0.0";
  const avgMessagesPerUser =
    totalUsers > 0 ? (totalMessages / totalUsers).toFixed(1) : "0.0";

  return {
    totalUsers,
    activeUsers,
    inactiveUsers,
    adminCount: derivedAdminFromList,
    totalTasks,
    totalMessages,
    activeRatePercent,
    avgTasksPerUser,
    avgMessagesPerUser,
  };
}

export function filterAdminUsers(
  users: AdminUserSummary[],
  query: string,
  roleFilter: AdminRoleFilter,
  statusFilter: AdminStatusFilter,
): AdminUserSummary[] {
  const normalizedQuery = query.trim().toLowerCase();

  return users.filter((user) => {
    const role = getNormalizedRole(user);
    if (roleFilter !== "all" && role !== roleFilter) {
      return false;
    }

    const active = isUserActive(user);
    if (statusFilter === "active" && !active) {
      return false;
    }
    if (statusFilter === "inactive" && active) {
      return false;
    }

    if (!normalizedQuery) return true;

    const haystacks = [
      String(user.id),
      user.email ?? "",
      user.name ?? "",
      role,
    ];
    return haystacks.some((val) => val.toLowerCase().includes(normalizedQuery));
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  pageItems: T[];
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
} {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * safePageSize;
  const endIndex = Math.min(items.length, startIndex + safePageSize);

  return {
    pageItems: items.slice(startIndex, endIndex),
    totalPages,
    currentPage,
    startIndex,
    endIndex,
  };
}
