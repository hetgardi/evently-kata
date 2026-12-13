import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/routes/route-paths";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-400">
        Error 404
      </p>

      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-neutral-950">
        Page not found
      </h1>

      <p className="mt-3 text-sm text-neutral-500">
        The page you're looking for doesn't exist.
      </p>

      <Link to={ROUTES.HOME} className="mt-7">
        <Button>Back to home</Button>
      </Link>
    </main>
  );
}
