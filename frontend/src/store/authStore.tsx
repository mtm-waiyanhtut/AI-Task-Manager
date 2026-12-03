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
import { setUnauthorizedHandler } from "@/services/api/interceptors";
import { normalizeApiError } from "@/services/api/errorHandler";
import { tokenStorage } from "@/services/storage/storage";

export interface AuthUser {
  id: number;
  email: string;
  username?: string;
  full_name?: string;
  role?: string;
  timezone?: string;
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
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractAccessToken(
  data: AuthResponseData | undefined,
): string | undefined {
  return data?.access_token ?? data?.token ?? data?.data?.access_token;
}

async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get(API_ENDPOINTS.auth.me);
  return data.user ?? data;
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
    async (data: AuthResponseData | undefined) => {
      const accessToken = extractAccessToken(data);
      if (!accessToken) {
        return false;
      }

      tokenStorage.setAccessToken(accessToken);
      setToken(accessToken);
      setUser(data?.user ?? (await fetchCurrentUser()));
      return true;
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    const storedToken = tokenStorage.getAccessToken();
    if (!storedToken) {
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
        await establishSession(data);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    [establishSession],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, isLoading, login, register, logout, refreshUser],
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
