import * as Api from "@/lib/_core/api";
import * as Auth from "@/lib/_core/auth";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type AuthState = {
  user: Auth.User | null;
  loading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
  refresh: () => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Auth.User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const refreshGeneration = useRef(0);

  const refresh = useCallback(async () => {
    const requestGeneration = ++refreshGeneration.current;
    try {
      setLoading(true);
      setError(null);
      const apiUser = await Api.getMe();
      if (requestGeneration !== refreshGeneration.current) return false;
      if (!apiUser) {
        setUser(null);
        await Auth.clearUserInfo();
        await Auth.removeSessionToken();
        queryClient.clear();
        return false;
      }
      const userInfo: Auth.User = { ...apiUser, lastSignedIn: new Date(apiUser.lastSignedIn) };
      setUser(userInfo);
      await Auth.setUserInfo(userInfo);
      return true;
    } catch (err) {
      if (requestGeneration !== refreshGeneration.current) return false;
      const authError = err instanceof Error ? err : new Error("Failed to verify your session");
      setError(authError);
      setUser(null);
      queryClient.clear();
      return false;
    } finally {
      if (requestGeneration === refreshGeneration.current) setLoading(false);
    }
  }, [queryClient]);

  const logout = useCallback(async () => {
    refreshGeneration.current += 1;
    try {
      await Api.logout();
    } catch {
      // Local logout proceeds even when the server cannot be reached.
    } finally {
      await Auth.removeSessionToken();
      await Auth.clearUserInfo();
      queryClient.clear();
      setUser(null);
      setLoading(false);
      setError(null);
    }
  }, [queryClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<AuthState>(() => ({
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    refresh,
    logout,
  }), [user, loading, error, refresh, logout]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
