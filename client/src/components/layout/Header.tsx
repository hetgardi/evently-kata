/**
 * Header.tsx — Application Navigation Header
 *
 * Displays the application brand, primary navigation,
 * authenticated user menu and authentication actions.
 */

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useLogout } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-black" : "text-neutral-500 hover:text-black"
  }`;

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSettled: () => navigate("/login", { replace: true }),
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="shrink-0 text-xl font-bold tracking-tight text-neutral-950"
        >
          evently<span className="text-neutral-400">.</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {isAuthenticated && (
            <>
              <NavLink to="/events" className={navLinkClass}>
                Explore events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                My bookings
              </NavLink>
              {user?.role === "ADMIN" && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-full border border-neutral-200 py-1 pl-1 pr-3 transition hover:bg-neutral-50 [&::-webkit-details-marker]:hidden">
                <span className="flex size-8 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-32 truncate text-sm font-medium text-neutral-800 sm:block">
                  {user.name}
                </span>
              </summary>

              <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
                <div className="border-b border-neutral-100 px-3 py-3">
                  <p className="truncate text-sm font-semibold text-neutral-950">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {user.email}
                  </p>
                  <p className="mt-1 text-xs font-medium text-neutral-400">
                    {user.role}
                  </p>
                </div>

                <div className="space-y-1 p-1 md:hidden">
                  <Link
                    to="/events"
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-neutral-100"
                  >
                    Explore events
                  </Link>
                  <Link
                    to="/bookings"
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-neutral-100"
                  >
                    My bookings
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin"
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-neutral-100"
                    >
                      Admin
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logout.isPending}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {logout.isPending ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </details>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/login")}
              >
                Sign in
              </Button>
              <Button size="sm" onClick={() => navigate("/register")}>
                Get started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
