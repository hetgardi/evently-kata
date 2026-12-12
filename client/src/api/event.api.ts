/**
 * event.api.ts — Event API
 *
 * Provides typed methods for retrieving, searching,
 * creating, updating and managing event availability.
 */

import { api } from "./axios";
import type { ApiResponse } from "@/types/api.types";
import type {
  AddSeatsPayload,
  CreateEventPayload,
  Event,
  EventFilters,
  UpdateEventPayload,
} from "@/types/event.types";

export const eventApi = {
  getAll: async (filters: Pick<EventFilters, "page" | "limit"> = {}) => {
    const response = await api.get<ApiResponse<Event[]>>("/events", {
      params: filters,
    });

    return response.data;
  },

  search: async (filters: EventFilters) => {
    const response = await api.get<ApiResponse<Event[]>>("/events/search", {
      params: filters,
    });

    return response.data;
  },

  getById: async (eventId: string) => {
    const response = await api.get<ApiResponse<Event>>(`/events/${eventId}`);

    return response.data;
  },

  create: async (payload: CreateEventPayload) => {
    const response = await api.post<ApiResponse<Event>>("/events", payload);

    return response.data;
  },

  update: async (eventId: string, payload: UpdateEventPayload) => {
    const response = await api.put<ApiResponse<Event>>(
      `/events/${eventId}`,
      payload,
    );

    return response.data;
  },

  delete: async (eventId: string) => {
    const response = await api.delete<ApiResponse<null>>(`/events/${eventId}`);

    return response.data;
  },

  addSeats: async (eventId: string, payload: AddSeatsPayload) => {
    const response = await api.post<ApiResponse<Event>>(
      `/events/${eventId}/add-seats`,
      payload,
    );

    return response.data;
  },
};
