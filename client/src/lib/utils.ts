/**
 * utils.ts — Shared UI Utilities
 *
 * Provides a reusable class-name helper for combining
 * conditional classes and resolving Tailwind conflicts.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
