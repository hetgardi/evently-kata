/**
 * useAuth.ts — Authentication Hooks
 *
 * Provides authentication state and mutations for
 * registration, login and logout operations.
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/api/auth.api";
import { useAuthContext } from "@/contexts/AuthContext";
import type { LoginCredentials, RegisterCredentials } from "@/types/auth.types";

export function useAuth() {
  return useAuthContext();
}

export function useLogin() {
  const { setSession } = useAuthContext();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await authApi.login(credentials);
      return response.data;
    },
    onSuccess: (session) => {
      setSession(session);
    },
  });
}

export function useRegister() {
  const { setSession } = useAuthContext();

  return useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      const response = await authApi.register(credentials);
      return response.data;
    },
    onSuccess: (session) => {
      setSession(session);
    },
  });
}

export function useLogout() {
  const { clearSession } = useAuthContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearSession();
      queryClient.clear();
    },
  });
}
