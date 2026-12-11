/**
 * axios.ts — Centralized HTTP Client
 *
 * Configures the shared Axios instance used by all API modules.
 * Handles the backend URL, request timeout and cookie credentials.
 */

import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10_000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});
