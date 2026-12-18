export function isAdminRole(
  user: { role?: string | null; is_admin?: boolean } | null | undefined,
): boolean {
  if (!user) return false;
  return user.role?.toLowerCase() === "admin" || Boolean(user.is_admin);
}
