import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeactivateAccountModalProps {
  open: boolean;
  userEmail?: string | null;
  isSubmitting: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export function DeactivateAccountModal({
  open,
  userEmail,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: DeactivateAccountModalProps) {
  const [confirmText, setConfirmText] = useState("");

  if (!open) return null;

  const canConfirm = confirmText.trim().toUpperCase() === "DEACTIVATE";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-account-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close modal"
        disabled={isSubmitting}
        onClick={onClose}
        className="fixed inset-0 bg-background/70 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lg">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-lg bg-destructive/10 p-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2
              id="deactivate-account-title"
              className="text-base font-semibold"
            >
              Deactivate your account
            </h2>
            <p className="text-xs text-muted-foreground">
              {userEmail ? `${userEmail} — ` : ""}
              Your account will be deactivated and you will be signed out. An
              administrator will be required to reactivate it.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="confirm-deactivate-input"
            className="text-xs font-medium text-foreground"
          >
            Type <span className="font-semibold">DEACTIVATE</span> to confirm
          </label>
          <input
            id="confirm-deactivate-input"
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DEACTIVATE"
            disabled={isSubmitting}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-2xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={!canConfirm || isSubmitting}
            onClick={() => void onConfirm()}
          >
            {isSubmitting ? "Deactivating..." : "Deactivate Account"}
          </Button>
        </div>
      </div>
    </div>
  );
}
