/**
 * PublicRoute.tsx — Public Route Guard
 *
 * Restricts authentication pages to unauthenticated users.
 * Redirects authenticated users to the event listing.
 */

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function PublicRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  return <Outlet />;
}
