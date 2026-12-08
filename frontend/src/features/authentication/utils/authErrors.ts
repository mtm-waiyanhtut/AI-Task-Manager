import {
  normalizeApiError,
  type ApiErrorPayload,
} from "@/services/api/errorHandler";

function isNetworkOrTimeout(err: ApiErrorPayload): boolean {
  const lower = err.message.toLowerCase();
  return (
    !err.status && (lower.includes("network") || lower.includes("timeout"))
  );
}

function formatWithStatusFallback(
  error: unknown,
  options: {
    statusCode: number;
    statusFallback: string;
    defaultFallback: string;
  },
): string {
  const normalized = normalizeApiError(error);
  const rawMessage = normalized.message.trim();

  if (isNetworkOrTimeout(normalized)) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  if (normalized.status === options.statusCode) {
    return rawMessage || options.statusFallback;
  }

  return rawMessage || options.defaultFallback;
}

export function formatLoginError(error: unknown): string {
  const err = normalizeApiError(error);
  const rawMessage = err.message.trim();
  const lower = rawMessage.toLowerCase();

  if (
    err.status === 403 ||
    lower.includes("deactivated") ||
    lower.includes("inactive")
  ) {
    return "This account has been deactivated. Contact an administrator if you need access restored.";
  }

  if (
    err.status === 401 ||
    lower.includes("invalid email or password") ||
    lower.includes("credentials")
  ) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }

  if (isNetworkOrTimeout(err)) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  return rawMessage || "Incorrect email or password. Please try again.";
}

export function formatRegisterError(error: unknown): string {
  const err = normalizeApiError(error);
  const rawMessage = err.message.trim();
  const lower = rawMessage.toLowerCase();

  if (err.status === 409 || lower.includes("already")) {
    return "An account with that email or username already exists.";
  }

  if (isNetworkOrTimeout(err)) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  return (
    rawMessage ||
    "Could not create your account. Please review your details and try again."
  );
}

export function formatForgotPasswordError(error: unknown): string {
  return formatWithStatusFallback(error, {
    statusCode: 400,
    statusFallback: "Please enter a valid email address.",
    defaultFallback: "Unable to process request right now. Please try again.",
  });
}

export function formatResetPasswordError(error: unknown): string {
  return formatWithStatusFallback(error, {
    statusCode: 400,
    statusFallback: "This reset link is invalid or has expired.",
    defaultFallback: "Unable to reset password right now. Please try again.",
  });
}
