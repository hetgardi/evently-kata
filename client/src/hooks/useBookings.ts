/**
 * useBookings.ts — Booking Query Hooks
 *
 * Manages the current user's bookings, ticket creation
 * and cancellation through TanStack Query.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingApi } from "@/api/booking.api";
import type { CreateBookingPayload } from "@/types/booking.types";

const BOOKING_QUERY_KEY = ["bookings"];
const EVENT_QUERY_KEY = ["events"];

export function useMyBookings() {
  return useQuery({
    queryKey: [...BOOKING_QUERY_KEY, "mine"],
    queryFn: async () => {
      const response = await bookingApi.getMyBookings();
      return response.data;
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      eventId,
      payload,
    }: {
      eventId: string;
      payload: CreateBookingPayload;
    }) => {
      const response = await bookingApi.create(eventId, payload);
      return response.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY }),
      ]);
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await bookingApi.cancel(bookingId);
      return response.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEY }),
      ]);
    },
  });
}
