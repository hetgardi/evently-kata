/**
 * modules/booking/validation/booking.validation.ts
 *
 * Validates booking requests and booking identifiers.
 */

import { z } from 'zod';

export const createBookingSchema = z.object({
  tickets: z.coerce
    .number()
    .int('Tickets must be a whole number')
    .positive('At least one ticket is required'),
});

export const bookingIdSchema = z.object({
  id: z.string().uuid('Invalid booking ID'),
});
