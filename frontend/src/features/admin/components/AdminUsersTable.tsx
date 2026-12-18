import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ListTodo,
  MessageSquare,
  Users,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isUserActive, type AdminUserSummary } from "../types/admin.types";
import { getNormalizedRole } from "../utils/adminMetrics";
import { UserRowActions, type PendingUserAction } from "./UserRowActions";

interface AdminUsersTableProps {
  users: AdminUserSummary[];
  totalFilteredCount: number;
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  currentUserId?: number | string | null;
  isLoading: boolean;
  clearingUserId: number | null;
  togglingUserId: number | null;
  onPageChange: (page: number) => void;
  onClearUserChat: (user: AdminUserSummary) => Promise<boolean>;
  onToggleUserActive: (
    user: AdminUserSummary,
    nextActive: boolean,
  ) => Promise<boolean>;
}

function getInitials(user: AdminUserSummary): string {
  const source = user.name?.trim() || user.email;
  return source.slice(0, 2).toUpperCase();
}

function getConfirmationCopy(action: PendingUserAction | null) {
  if (!action) return null;

  switch (action.type) {
    case "activate":
      return {
        title: "Activate user account?",
        description: `Restore sign-in and workspace access for ${action.user.email}.`,
        confirmLabel: "Activate account",
        destructive: false,
      };
    case "deactivate":
      return {
        title: "Deactivate user account?",
        description: `${action.user.email} will immediately lose access and won't be able to sign in until reactivated.`,
        confirmLabel: "Deactivate account",
        destructive: true,
      };
    case "clear-chat":
      return {
        title: "Clear RAG chat history?",
        description: `Permanently delete all chat messages for ${action.user.email}. Their tasks will remain untouched.`,
        confirmLabel: "Clear chat history",
        destructive: true,
      };
  }
}

export function AdminUsersTable({
  users,
  totalFilteredCount,
  currentPage,
  totalPages,
  startIndex,
  endIndex,
  currentUserId,
  isLoading,
  clearingUserId,
  togglingUserId,
  onPageChange,
  onClearUserChat,
  onToggleUserActive,
}: AdminUsersTableProps) {
  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(
    null,
  );

  const isConfirmBusy = Boolean(
    pendingAction &&
    (clearingUserId === pendingAction.user.id ||
      togglingUserId === pendingAction.user.id),
  );

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    let ok = false;
    if (pendingAction.type === "activate") {
      ok = await onToggleUserActive(pendingAction.user, true);
    } else if (pendingAction.type === "deactivate") {
      ok = await onToggleUserActive(pendingAction.user, false);
    } else if (pendingAction.type === "clear-chat") {
      ok = await onClearUserChat(pendingAction.user);
    }

    if (ok) {
      setPendingAction(null);
    }
  };

  const dialogCopy = getConfirmationCopy(pendingAction);

  return (
    <>
      <section className="w-full space-y-4">
        {/* Full-width transparent header */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-base font-semibold tracking-tight">
            Users ({totalFilteredCount})
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage account access, activity counts, and RAG chat history.
          </p>
        </div>

        {isLoading && users.length === 0 ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
            <Users className="mb-2 h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm font-medium">No matching users found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your search or status filter.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile App-Grade List (< md) — full width, no box wrapper */}
            <div className="divide-y divide-border/60 border-y border-border/60 md:hidden">
              {users.map((u) => {
                const role = getNormalizedRole(u);
                const active = isUserActive(u);
                const isBusy =
                  clearingUserId === u.id || togglingUserId === u.id;

                return (
                  <div key={u.id} className="py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(u)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">
                            {u.name || u.email}
                          </div>
                          {u.name && (
                            <div className="truncate text-xs text-muted-foreground">
                              {u.email}
                            </div>
                          )}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant={
                                role === "admin" ? "default" : "secondary"
                              }
                              className="h-5 px-2 text-[11px] capitalize"
                            >
                              {role}
                            </Badge>
                            <Badge
                              variant={active ? "outline" : "destructive"}
                              className={
                                active
                                  ? "h-5 border-emerald-500/30 bg-emerald-500/10 px-2 text-[11px] text-emerald-700 dark:text-emerald-300"
                                  : "h-5 px-2 text-[11px]"
                              }
                            >
                              {active ? "Active" : "Deactivated"}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <UserRowActions
                        user={u}
                        currentUserId={currentUserId}
                        isBusy={isBusy}
                        onSelectAction={setPendingAction}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between pl-12 text-xs text-muted-foreground">
                      <span className="tabular-nums">ID #{u.id}</span>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <ListTodo className="h-3.5 w-3.5" />
                          {u.task_count ?? 0} tasks
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {u.chat_message_count ?? 0} msgs
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Full-Width Transparent Table (md+) */}
            <div className="hidden w-full md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/60 hover:bg-transparent">
                    <TableHead className="w-16 pl-0">ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead className="w-28">Role</TableHead>
                    <TableHead className="w-32">Status</TableHead>
                    <TableHead className="w-24 text-right">Tasks</TableHead>
                    <TableHead className="w-28 text-right">Messages</TableHead>
                    <TableHead className="w-12 pr-0 text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const role = getNormalizedRole(u);
                    const active = isUserActive(u);
                    const isBusy =
                      clearingUserId === u.id || togglingUserId === u.id;

                    return (
                      <TableRow
                        key={u.id}
                        className="border-b border-border/60 hover:bg-muted/30"
                      >
                        <TableCell className="pl-0 text-muted-foreground tabular-nums">
                          #{u.id}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {getInitials(u)}
                            </div>
                            <div className="min-w-0">
                              <div className="truncate font-medium">
                                {u.email}
                              </div>
                              {u.name && (
                                <div className="truncate text-xs text-muted-foreground">
                                  {u.name}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={role === "admin" ? "default" : "secondary"}
                            className="capitalize"
                          >
                            {role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={active ? "outline" : "destructive"}
                            className={
                              active
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : undefined
                            }
                          >
                            {active ? "Active" : "Deactivated"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {u.task_count ?? "-"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {u.chat_message_count ?? "-"}
                        </TableCell>
                        <TableCell className="pr-0 text-right">
                          <UserRowActions
                            user={u}
                            currentUserId={currentUserId}
                            isBusy={isBusy}
                            onSelectAction={setPendingAction}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination bar */}
            <div className="flex flex-col gap-3 pt-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <div className="text-center tabular-nums sm:text-left">
                Showing {startIndex + 1}–{endIndex} of {totalFilteredCount}{" "}
                users
              </div>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1 || isLoading}
                  onClick={() => onPageChange(currentPage - 1)}
                  className="h-8 gap-1 rounded-lg"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>
                <span className="px-2 font-medium text-foreground tabular-nums">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages || isLoading}
                  onClick={() => onPageChange(currentPage + 1)}
                  className="h-8 gap-1 rounded-lg"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Shared Confirmation Dialog for Activate / Deactivate / Clear Chat */}
      <AlertDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !isConfirmBusy) {
            setPendingAction(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogCopy?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogCopy?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isConfirmBusy}
              onClick={() => setPendingAction(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={dialogCopy?.destructive ? "destructive" : "default"}
              disabled={isConfirmBusy}
              onClick={() => void handleConfirmAction()}
              className="rounded-xl"
            >
              {isConfirmBusy ? "Processing..." : dialogCopy?.confirmLabel}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
