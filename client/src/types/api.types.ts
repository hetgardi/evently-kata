/**
 * api.types.ts — Shared API Contracts
 *
 * Defines the standardized response and pagination
 * structures returned by the backend.
 */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
