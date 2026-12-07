import axios from "axios";

export interface ApiErrorPayload {
  message: string;
  status?: number;
  code?: string;
}

export function normalizeApiError(error: unknown): ApiErrorPayload {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | { message?: string; error?: string; code?: string }
      | undefined;

    return {
      message:
        data?.message ||
        data?.error ||
        error.message ||
        "Unexpected server error",
      status,
      code: data?.code,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: "An unknown error occurred" };
}
