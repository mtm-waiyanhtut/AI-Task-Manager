import axios from "axios";

export interface ApiErrorPayload {
  message: string;
  status?: number;
  code?: string;
}

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message?: unknown }).message === "string"
  );
}

function isDefaultAxiosMessage(msg: string | undefined): boolean {
  return (
    typeof msg === "string" &&
    /^Request failed with status code \d+$/i.test(msg.trim())
  );
}

export function normalizeApiError(error: unknown): ApiErrorPayload {
  if (isApiErrorPayload(error)) {
    return {
      message: error.message,
      status: error.status,
      code: error.code,
    };
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | { message?: string; error?: string; detail?: string; code?: string }
      | undefined;

    const serverMsg =
      typeof data === "string"
        ? data
        : data?.message || data?.error || data?.detail;

    const fallbackMsg = !isDefaultAxiosMessage(error.message)
      ? error.message
      : undefined;

    return {
      message: serverMsg || fallbackMsg || "Unexpected server error",
      status,
      code: data?.code,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: "An unknown error occurred" };
}
