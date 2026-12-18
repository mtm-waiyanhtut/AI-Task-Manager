import { apiClient } from "@/services/api/client";
import type {
  AdminStats,
  AdminUserSummary,
  ClearUserChatResponse,
  UpdateUserStatusResponse,
} from "../types/admin.types";

const ADMIN_ENDPOINTS = {
  stats: "/admin/stats",
  users: "/admin/users",
  clearUserChat: (userId: number) => `/admin/users/${userId}/chat`,
  userStatus: (userId: number) => `/admin/users/${userId}/status`,
  deactivateSelf: "/auth/me/deactivate",
} as const;

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const response = await apiClient.get<{ stats?: AdminStats } & AdminStats>(
      ADMIN_ENDPOINTS.stats,
    );
    const data = response.data;
    return data.stats ?? data;
  },

  async listUsers(): Promise<AdminUserSummary[]> {
    const response = await apiClient.get<{ users?: AdminUserSummary[] }>(
      ADMIN_ENDPOINTS.users,
    );
    return Array.isArray(response.data.users) ? response.data.users : [];
  },

  async clearUserChat(userId: number): Promise<ClearUserChatResponse> {
    const response = await apiClient.delete<ClearUserChatResponse>(
      ADMIN_ENDPOINTS.clearUserChat(userId),
    );
    return response.data;
  },

  async setUserActive(
    userId: number,
    isActive: boolean,
  ): Promise<UpdateUserStatusResponse> {
    const response = await apiClient.patch<UpdateUserStatusResponse>(
      ADMIN_ENDPOINTS.userStatus(userId),
      { is_active: isActive },
    );
    return response.data;
  },

  async deactivateSelf(): Promise<{ message?: string }> {
    const response = await apiClient.post<{ message?: string }>(
      ADMIN_ENDPOINTS.deactivateSelf,
    );
    return response.data;
  },
};
