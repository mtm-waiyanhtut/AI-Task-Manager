import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { normalizeApiError } from "@/services/api/errorHandler";
import { useAuth } from "@/store/authStore";

export function useSelfDeactivate() {
  const { deactivateAccount } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openModal = useCallback(() => {
    setError(null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    setError(null);
    setIsOpen(false);
  }, [isSubmitting]);

  const confirmDeactivate = useCallback(
    async (onAfterSuccess?: () => void) => {
      setIsSubmitting(true);
      setError(null);
      try {
        await deactivateAccount();
        setIsOpen(false);
        onAfterSuccess?.();
        navigate("/login", { replace: true });
      } catch (err) {
        setError(
          normalizeApiError(err).message || "Failed to deactivate account.",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [deactivateAccount, navigate],
  );

  return {
    isOpen,
    isSubmitting,
    error,
    openModal,
    closeModal,
    confirmDeactivate,
  };
}
