/**
 * api-error.ts — API Error Utilities
 *
 * Extracts readable error messages from Axios responses
 * and provides a consistent fallback for unexpected errors.
 */

import { isAxiosError } from "axios";

interface ApiErrorResponse {
  message?: string;
}

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.message ?? "Something went wrong. Please try again."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}
