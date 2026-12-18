import type { ApiErrorPayload } from "@/services/api/errorHandler";

export function formatLoginError(error: unknown): string {
  const err = error as ApiErrorPayload | undefined;
  const rawMessage = err?.message?.trim() || "";
  const lower = rawMessage.toLowerCase();

  if (
    err?.status === 403 ||
    lower.includes("deactivated") ||
    lower.includes("inactive")
  ) {
    return "This account has been deactivated. Contact an administrator if you need access restored.";
  }

  if (
    err?.status === 401 ||
    lower.includes("invalid email or password") ||
    lower.includes("credentials")
  ) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }

  if (
    !err?.status &&
    (lower.includes("network") || lower.includes("timeout"))
  ) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  return rawMessage || "Incorrect email or password. Please try again.";
}

export function formatRegisterError(error: unknown): string {
  const err = error as ApiErrorPayload | undefined;
  const rawMessage = err?.message?.trim() || "";
  const lower = rawMessage.toLowerCase();

  if (err?.status === 409 || lower.includes("already")) {
    return (
      rawMessage || "An account with that email or username already exists."
    );
  }

  if (
    !err?.status &&
    (lower.includes("network") || lower.includes("timeout"))
  ) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  return (
    rawMessage ||
    "Could not create your account. Please review your details and try again."
  );
}
