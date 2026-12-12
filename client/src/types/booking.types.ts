/**
 * booking.types.ts — Booking Contracts
 *
 * Defines booking records and ticket booking payloads
 * returned or accepted by the booking API.
 */

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number | string;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingPayload {
  tickets: number;
}
