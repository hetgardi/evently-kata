/**
 * LoginForm.tsx — User Login Form
 *
 * Provides a validated login form using React Hook Form
 * and Zod, and authenticates users through the useLogin hook.
 */

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api-error";
import { useLogin } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const navigate = useNavigate();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    login.mutate(values, {
      onSuccess: () => navigate("/events", { replace: true }),
    });
  };

  return (
    <Card className="w-full max-w-md border-neutral-200 shadow-sm">
      <CardHeader className="gap-2 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
          Welcome back
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          Sign in to your account
        </h1>
        <p className="text-sm text-neutral-500">
          Access your bookings and discover upcoming events.
        </p>
      </CardHeader>

      <CardContent>
        {login.isError && (
          <Alert variant="danger" className="mb-5">
            {getApiErrorMessage(login.error)}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-neutral-800"
            >
              Email address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-neutral-800"
            >
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" block disabled={login.isPending}>
            {login.isPending ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-neutral-950 underline underline-offset-4 hover:text-neutral-600"
          >
            Create account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
