import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiClient } from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import {
  normalizeApiError,
  type ApiErrorPayload,
} from "@/services/api/errorHandler";
import { setUnauthorizedHandler } from "@/services/api/interceptors";
import { tokenStorage } from "@/services/storage/storage";

export interface AuthUser {
  id: number;
  email: string;
  username?: string;
  full_name?: string;
  role?: string;
  timezone?: string;
  is_active?: boolean;
}

export interface RegisterPayload {
  email: string;
  password: string;
  username?: string;
  full_name?: string;
}

interface AuthResponseData {
  access_token?: string;
  token?: string;
  user?: AuthUser;
  data?: {
    access_token?: string;
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  deactivateAccount: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractAccessToken(
  data: AuthResponseData | undefined,
): string | undefined {
  return data?.access_token ?? data?.token ?? data?.data?.access_token;
}

function assertActiveUser(user: AuthUser): AuthUser {
  if (user.is_active === false) {
    const deactivatedError: ApiErrorPayload = {
      message: "Account is deactivated",
      status: 403,
      code: "ACCOUNT_DEACTIVATED",
    };
    throw deactivatedError;
  }
  return user;
}

async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get(API_ENDPOINTS.auth.me);
  return assertActiveUser(data.user ?? data);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    tokenStorage.getAccessToken(),
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    tokenStorage.clearAccessToken();
    setToken(null);
    setUser(null);
  }, []);

  const establishSession = useCallback(
    async (data: AuthResponseData | undefined): Promise<boolean> => {
      const accessToken = extractAccessToken(data);
      if (!accessToken) {
        return false;
      }

      tokenStorage.setAccessToken(accessToken);
      try {
        const resolvedUser = assertActiveUser(
          data?.user ?? (await fetchCurrentUser()),
        );
        setToken(accessToken);
        setUser(resolvedUser);
        return true;
      } catch (err) {
        tokenStorage.clearAccessToken();
        setToken(null);
        setUser(null);
        throw err;
      }
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    const storedToken = tokenStorage.getAccessToken();
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      setUser(await fetchCurrentUser());
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    void refreshUser();
    return () => setUnauthorizedHandler(null);
  }, [logout, refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const { data } = await apiClient.post<AuthResponseData>(
          API_ENDPOINTS.auth.login,
          { email, password },
        );
        const hasSession = await establishSession(data);
        if (!hasSession) {
          throw new Error("Login response did not include an access token");
        }
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    [establishSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      try {
        const { data } = await apiClient.post<AuthResponseData>(
          API_ENDPOINTS.auth.register,
          payload,
        );
        const hasSession = await establishSession(data);
        if (!hasSession) {
          throw new Error(
            "Registration response did not include an access token",
          );
        }
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    [establishSession],
  );

  const deactivateAccount = useCallback(async () => {
    try {
      const deactivateEndpoint =
        (API_ENDPOINTS.auth as { deactivate?: string }).deactivate ??
        "/auth/me/deactivate";
      await apiClient.post(deactivateEndpoint);
      logout();
    } catch (error) {
      throw normalizeApiError(error);
    }
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      register,
      deactivateAccount,
      logout,
      refreshUser,
    }),
    [
      user,
      token,
      isLoading,
      login,
      register,
      deactivateAccount,
      logout,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
