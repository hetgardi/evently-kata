/**
 * queryClient.ts — TanStack Query Configuration
 *
 * Creates the application-wide QueryClient.
 * Defines default caching, retry and refetch behavior
 * for server-state queries and mutations.
 */

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
