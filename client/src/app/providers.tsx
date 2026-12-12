/**
 * providers.tsx — Application Provider Composition
 *
 * Combines TanStack Query and authentication providers
 * into a single application-level provider component.
 */

import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./queryClient";
import { AuthProvider } from "@/contexts/AuthContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
