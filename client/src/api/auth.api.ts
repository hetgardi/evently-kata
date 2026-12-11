/**
 * auth.api.ts — Authentication API
 *
 * Provides typed methods for registration, login,
 * token refresh and logout operations.
 */

import { api } from "./axios";
import type { ApiResponse } from "@/types/api.types";
import type {
  AuthSession,
  LoginCredentials,
  RefreshedTokens,
  RegisterCredentials,
} from "@/types/auth.types";

export const authApi = {
  register: async (payload: RegisterCredentials) => {
    const response = await api.post<ApiResponse<AuthSession>>(
      "/auth/register",
      payload,
    );

    return response.data;
  },

  login: async (payload: LoginCredentials) => {
    const response = await api.post<ApiResponse<AuthSession>>(
      "/auth/login",
      payload,
    );

    return response.data;
  },

  refresh: async (refreshToken: string) => {
    const response = await api.post<ApiResponse<RefreshedTokens>>(
      "/auth/refresh",
      { refreshToken },
    );

    return response.data;
  },

  logout: async () => {
    const response = await api.post<ApiResponse<null>>("/auth/logout");

    return response.data;
  },
};
