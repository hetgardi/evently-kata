/**
 * input.tsx — Reusable Input Component
 *
 * Provides a consistent form input with accessible focus,
 * disabled and invalid states.
 */

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ className, invalid = false, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-neutral-900",
        "placeholder:text-neutral-400",
        "transition-colors duration-200",
        "focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10",
        "disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:opacity-60",
        invalid
          ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
          : "border-neutral-300",
        className,
      )}
      {...props}
    />
  );
}
