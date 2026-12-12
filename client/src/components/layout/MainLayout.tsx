/**
 * MainLayout.tsx — Authenticated Application Layout
 *
 * Provides the shared header, responsive content area
 * and footer for all protected application pages.
 */

import { Outlet } from "react-router-dom";
import { Header } from "@/components/layout/Header";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-5 text-xs text-neutral-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} evently. All rights reserved.</p>
          <p>Discover. Book. Experience.</p>
        </div>
      </footer>
    </div>
  );
}
