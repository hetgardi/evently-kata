/**
 * useEvents.ts — Event Query Hooks
 *
 * Manages event fetching, searching, caching and
 * administrative event mutations through TanStack Query.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { eventApi } from "@/api/event.api";
import type {
  AddSeatsPayload,
  CreateEventPayload,
  EventFilters,
  UpdateEventPayload,
} from "@/types/event.types";

const EVENT_QUERY_KEY = ["events"];

export function useEvents(page = 1, limit = 10) {
  return useQuery({
    queryKey: [...EVENT_QUERY_KEY, "list", page, limit],
    queryFn: async () => {
      const response = await eventApi.getAll({ page, limit });
      return response.data;
    },
  });
}

export function useSearchEvents(filters: EventFilters, enabled = true) {
  return useQuery({
    queryKey: [...EVENT_QUERY_KEY, "search", filters],
    queryFn: async () => {
      const response = await eventApi.search(filters);
      return response.data;
    },
    enabled,
  });
}

export function useEvent(eventId: string) {
  return useQuery({
    queryKey: [...EVENT_QUERY_KEY, "detail", eventId],
    queryFn: async () => {
      const response = await eventApi.getById(eventId);
      return response.data;
    },
    enabled: Boolean(eventId),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateEventPayload) => {
      const response = await eventApi.create(payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      eventId,
      payload,
    }: {
      eventId: string;
      payload: UpdateEventPayload;
    }) => {
      const response = await eventApi.update(eventId, payload);
      return response.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...EVENT_QUERY_KEY, "detail", variables.eventId],
      });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY });
    },
  });
}

export function useAddEventSeats() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      eventId,
      payload,
    }: {
      eventId: string;
      payload: AddSeatsPayload;
    }) => {
      const response = await eventApi.addSeats(eventId, payload);
      return response.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...EVENT_QUERY_KEY, "detail", variables.eventId],
      });
    },
  });
}
