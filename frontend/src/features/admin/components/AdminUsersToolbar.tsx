import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { AdminRoleFilter, AdminStatusFilter } from "../types/admin.types";

interface AdminUsersToolbarProps {
  searchQuery: string;
  roleFilter: AdminRoleFilter;
  statusFilter: AdminStatusFilter;
  pageSize: number;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: AdminRoleFilter) => void;
  onStatusFilterChange: (value: AdminStatusFilter) => void;
  onPageSizeChange: (value: number) => void;
}

export function AdminUsersToolbar({
  searchQuery,
  roleFilter,
  statusFilter,
  pageSize,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageSizeChange,
}: AdminUsersToolbarProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5">
        <label
          htmlFor="admin-user-search"
          className="text-xs font-medium text-muted-foreground"
        >
          Search users
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="admin-user-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Email, name, or ID..."
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-role-filter"
          className="text-xs font-medium text-muted-foreground"
        >
          Role
        </label>
        <select
          id="admin-role-filter"
          value={roleFilter}
          onChange={(e) =>
            onRoleFilterChange(e.target.value as AdminRoleFilter)
          }
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-2xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <option value="all">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-status-filter"
          className="text-xs font-medium text-muted-foreground"
        >
          Account status
        </label>
        <select
          id="admin-status-filter"
          value={statusFilter}
          onChange={(e) =>
            onStatusFilterChange(e.target.value as AdminStatusFilter)
          }
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-2xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-page-size"
          className="text-xs font-medium text-muted-foreground"
        >
          Rows per page
        </label>
        <select
          id="admin-page-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-2xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <option value={5}>5 rows</option>
          <option value={10}>10 rows</option>
          <option value={25}>25 rows</option>
          <option value={50}>50 rows</option>
        </select>
      </div>
    </div>
  );
}
