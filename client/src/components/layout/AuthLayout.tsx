/**
 * AuthLayout.tsx — Authentication Page Layout
 *
 * Provides a focused layout for public authentication pages
 * with a branded introduction and responsive form area.
 */

import { Link, Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white lg:flex">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          evently<span className="text-neutral-500">.</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-neutral-400">
            Make time for experiences
          </p>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            Great events.
            <br />
            Unforgettable moments.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-neutral-400">
            Discover experiences, reserve your tickets and keep every booking in
            one place.
          </p>
        </div>

        <p className="text-sm text-neutral-500">
          © {new Date().getFullYear()} evently.
        </p>

        <div className="absolute -bottom-40 -right-32 size-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-24 -right-16 size-64 rounded-full border border-white/10" />
      </section>

      <section className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
        <Link
          to="/"
          className="mb-10 text-2xl font-bold tracking-tight text-neutral-950 lg:hidden"
        >
          evently<span className="text-neutral-400">.</span>
        </Link>

        <div className="w-full max-w-md">
          <Outlet />
        </div>

        <p className="mt-10 text-center text-xs text-neutral-400">
          Secure access to your event booking account
        </p>
      </section>
    </main>
  );
}
