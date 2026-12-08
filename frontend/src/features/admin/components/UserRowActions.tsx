import { useState } from "react";
import {
  Loader2,
  MoreHorizontal,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { isUserActive, type AdminUserSummary } from "../types/admin.types";
import { canAdminToggleUserStatus } from "../utils/adminMetrics";

export type PendingUserAction =
  | { type: "activate"; user: AdminUserSummary }
  | { type: "deactivate"; user: AdminUserSummary }
  | { type: "clear-chat"; user: AdminUserSummary };

interface UserRowActionsProps {
  user: AdminUserSummary;
  currentUserId?: number | string | null;
  isBusy: boolean;
  onSelectAction: (action: PendingUserAction) => void;
}

export function UserRowActions({
  user,
  currentUserId,
  isBusy,
  onSelectAction,
}: UserRowActionsProps) {
  const [open, setOpen] = useState(false);
  const active = isUserActive(user);
  const togglePermission = canAdminToggleUserStatus(user, currentUserId);

  const handleSelect = (action: PendingUserAction) => {
    setOpen(false);
    onSelectAction(action);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        disabled={isBusy}
        aria-label={`Manage ${user.email}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
      >
        {isBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MoreHorizontal className="h-4 w-4" />
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-56 rounded-xl p-1.5">
        <div className="truncate px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
          {user.email}
        </div>

        <div className="my-1 h-px bg-border/60" />

        {active ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!togglePermission.allowed || isBusy}
            onClick={() => handleSelect({ type: "deactivate", user })}
            className="h-8 w-full justify-start gap-2 rounded-lg px-2.5 text-xs font-normal"
          >
            <UserX className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>Deactivate account</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!togglePermission.allowed || isBusy}
            onClick={() => handleSelect({ type: "activate", user })}
            className="h-8 w-full justify-start gap-2 rounded-lg px-2.5 text-xs font-normal"
          >
            <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Activate account</span>
          </Button>
        )}

        {!togglePermission.allowed && togglePermission.reason && (
          <div className="flex items-start gap-1.5 px-2.5 py-1.5 text-[11px] leading-snug text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{togglePermission.reason}</span>
          </div>
        )}

        <div className="my-1 h-px bg-border/60" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy}
          onClick={() => handleSelect({ type: "clear-chat", user })}
          className="h-8 w-full justify-start gap-2 rounded-lg px-2.5 text-xs font-normal text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear chat history</span>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
