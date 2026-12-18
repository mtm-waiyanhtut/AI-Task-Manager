export interface AdminStats {
  total_users?: number;
  total_tasks?: number;
  total_chat_messages?: number;
  active_users?: number;
  inactive_users?: number;
  [key: string]: number | string | boolean | null | undefined;
}

export interface AdminUserSummary {
  id: number;
  email: string;
  name?: string | null;
  role?: string | null;
  is_admin?: boolean;
  is_active?: boolean;
  task_count?: number;
  chat_message_count?: number;
  created_at?: string;
}

export interface ClearUserChatResponse {
  message?: string;
  deleted_count?: number;
  user_id?: number;
}

export interface UpdateUserStatusResponse {
  message?: string;
  user?: AdminUserSummary;
}

export type AdminStatusFilter = "all" | "active" | "inactive";
export type AdminRoleFilter = "all" | "admin" | "user";

export function isAdminRole(
  user: { role?: string | null; is_admin?: boolean } | null | undefined,
): boolean {
  if (!user) return false;
  return user.role?.toLowerCase() === "admin" || Boolean(user.is_admin);
}

export function isUserActive(
  user: Pick<AdminUserSummary, "is_active"> | null | undefined,
): boolean {
  if (!user) return true;
  return user.is_active !== false;
}
