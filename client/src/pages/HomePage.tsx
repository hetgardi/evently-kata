import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/routes/route-paths";

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <section className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
            Discover something extraordinary
          </p>

          <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight text-neutral-950 sm:text-7xl">
            Your next great
            <br />
            experience starts here.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-500">
            Explore upcoming events, find experiences worth remembering and
            reserve your tickets in just a few steps.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() =>
                navigate(isAuthenticated ? ROUTES.EVENTS : ROUTES.LOGIN)
              }
            >
              Explore events
            </Button>

            {!isAuthenticated && (
              <Link
                to={ROUTES.REGISTER}
                className="inline-flex h-12 items-center rounded-lg border border-neutral-300 px-7 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50"
              >
                Create account
              </Link>
            )}
          </div>
        </section>

        <section className="mt-20 grid grid-cols-1 gap-6 border-t border-neutral-200 pt-8 sm:grid-cols-3">
          {[
            {
              title: "Discover",
              description: "Find events that interest you.",
            },
            {
              title: "Reserve",
              description: "Book your tickets with ease.",
            },
            {
              title: "Experience",
              description: "Make every event memorable.",
            },
          ].map((item) => (
            <div key={item.title}>
              <h2 className="text-2xl font-semibold text-neutral-950">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                {item.description}
              </p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
