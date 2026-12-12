/**
 * AuthContext.tsx — Authentication Context
 *
 * Maintains the authenticated user's client-side session.
 * Stores the access token in memory and configures Axios
 * to attach it to protected API requests.
 */

import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";
import { api } from "@/api/axios";
import type { AuthSession, AuthUser } from "@/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const setSession = (session: AuthSession) => {
    setUser(session.user);
    api.defaults.headers.common.Authorization = `Bearer ${session.accessToken}`;
  };

  const clearSession = () => {
    setUser(null);
    delete api.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        setSession,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }

  return context;
}
