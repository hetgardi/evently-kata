/**
 * skeleton.tsx — Loading Skeleton Component
 *
 * Displays lightweight placeholders while page content
 * or server data is loading.
 */

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-neutral-200", className)}
      {...props}
    />
  );
}
