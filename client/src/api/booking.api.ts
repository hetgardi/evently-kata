/**
 * booking.api.ts — Booking API
 *
 * Provides typed methods for booking event tickets,
 * retrieving the current user's bookings and cancellation.
 */

import { api } from "./axios";
import type { ApiResponse } from "@/types/api.types";
import type { Booking, CreateBookingPayload } from "@/types/booking.types";

export const bookingApi = {
  create: async (eventId: string, payload: CreateBookingPayload) => {
    const response = await api.post<ApiResponse<Booking>>(
      `/events/${eventId}/book`,
      payload,
    );

    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get<ApiResponse<Booking[]>>("/bookings/me");

    return response.data;
  },

  cancel: async (bookingId: string) => {
    const response = await api.post<ApiResponse<Booking>>(
      `/bookings/${bookingId}/cancel`,
    );

    return response.data;
  },
};
