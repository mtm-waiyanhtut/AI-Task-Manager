import { useCallback, useState } from "react";
import { notify } from "@/components/common/AppNotification";
import { normalizeApiError } from "@/services/api/errorHandler";
import { adminService } from "../services/admin.service";
import type { AdminUserSummary } from "../types/admin.types";

interface RunUserMutationOptions {
  targetUser: AdminUserSummary;
  setBusyUserId: (id: number | null) => void;
  action: () => Promise<{ message?: string } | void>;
  successTitle: string;
  successDescription: string;
  errorTitle: string;
  fallbackErrorMessage: string;
  onAfterSuccess: () => Promise<void>;
}

export function useAdminMutations(onAfterSuccess: () => Promise<void>) {
  const [clearingUserId, setClearingUserId] = useState<number | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);

  const runUserMutation = useCallback(
    async ({
      targetUser,
      setBusyUserId,
      action,
      successTitle,
      successDescription,
      errorTitle,
      fallbackErrorMessage,
      onAfterSuccess: refreshAfter,
    }: RunUserMutationOptions): Promise<boolean> => {
      setBusyUserId(targetUser.id);
      try {
        const result = await action();
        notify.success(
          successTitle,
          (result && typeof result === "object" && result.message) ||
            successDescription,
        );
        await refreshAfter();
        return true;
      } catch (err) {
        notify.error(
          errorTitle,
          normalizeApiError(err).message || fallbackErrorMessage,
        );
        return false;
      } finally {
        setBusyUserId(null);
      }
    },
    [],
  );

  const clearUserChat = useCallback(
    (targetUser: AdminUserSummary) =>
      runUserMutation({
        targetUser,
        setBusyUserId: setClearingUserId,
        action: () => adminService.clearUserChat(targetUser.id),
        successTitle: "Chat history cleared",
        successDescription: `Cleared chat history for ${targetUser.email} (ID ${targetUser.id}).`,
        errorTitle: "Failed to clear chat history",
        fallbackErrorMessage: "Failed to clear user chat.",
        onAfterSuccess,
      }),
    [onAfterSuccess, runUserMutation],
  );

  const toggleUserActive = useCallback(
    (targetUser: AdminUserSummary, nextActive: boolean) =>
      runUserMutation({
        targetUser,
        setBusyUserId: setTogglingUserId,
        action: () => adminService.setUserActive(targetUser.id, nextActive),
        successTitle: nextActive ? "Account activated" : "Account deactivated",
        successDescription: `${nextActive ? "Activated" : "Deactivated"} account for ${targetUser.email}.`,
        errorTitle: nextActive
          ? "Failed to activate account"
          : "Failed to deactivate account",
        fallbackErrorMessage: `Failed to ${nextActive ? "activate" : "deactivate"} user.`,
        onAfterSuccess,
      }),
    [onAfterSuccess, runUserMutation],
  );

  return {
    clearingUserId,
    togglingUserId,
    clearUserChat,
    toggleUserActive,
  };
}
