import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { tokenStorage } from "../storage/storage";
import { normalizeApiError } from "./errorHandler";

let onUnauthorizedCallback: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedCallback = handler;
}

export function attachInterceptors(client: AxiosInstance): void {
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = tokenStorage.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(normalizeApiError(error)),
  );

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const normalized = normalizeApiError(error);
      if (normalized.status === 401) {
        tokenStorage.clearAccessToken();
        onUnauthorizedCallback?.();
      }
      return Promise.reject(normalized);
    },
  );
}
