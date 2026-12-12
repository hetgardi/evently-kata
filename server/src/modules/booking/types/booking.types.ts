/**
 * modules/booking/types/booking.types.ts
 *
 * Defines booking inputs and repository operation results.
 */

export interface CreateBookingInput {
  userId: string;
  eventId: string;
  tickets: number;
}

export type BookingOperationResult<T> =
  | { type: 'SUCCESS'; data: T }
  | { type: 'EVENT_NOT_FOUND' }
  | { type: 'BOOKING_NOT_FOUND' }
  | { type: 'INSUFFICIENT_SEATS' }
  | { type: 'EVENT_STARTED' }
  | { type: 'ALREADY_CANCELLED' }
  | { type: 'NOT_OWNER' };
