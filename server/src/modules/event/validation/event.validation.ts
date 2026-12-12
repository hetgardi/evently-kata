/**
 * modules/event/validation/event.validation.ts — Event Validation
 *
 * Validates event creation, updates, search filters, and seat additions.
 */

import { z } from 'zod';
import { EVENT_CATEGORIES } from '../types/event.types';

const eventCategorySchema = z.enum(EVENT_CATEGORIES);

export const createEventSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Event code is required')
    .max(50)
    .transform((value) => value.toUpperCase()),

  name: z.string().trim().min(2, 'Event name must contain at least 2 characters').max(150),

  venue: z.string().trim().min(2, 'Venue is required').max(200),

  category: eventCategorySchema,

  startsAt: z.coerce.date(),

  price: z.coerce.number().positive('Price must be greater than zero').finite(),

  seatsAvailable: z.coerce.number().int().min(0, 'Seats cannot be negative'),
});

export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required for update',
  });

export const searchEventsSchema = z
  .object({
    q: z.string().trim().optional(),
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: eventCategorySchema.optional(),

    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),

    priceMin: z.coerce.number().min(0).optional(),
    priceMax: z.coerce.number().min(0).optional(),

    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
  })
  .refine((data) => !data.dateFrom || !data.dateTo || data.dateFrom <= data.dateTo, {
    message: 'Start date must be before end date',
  })
  .refine(
    (data) =>
      data.priceMin === undefined || data.priceMax === undefined || data.priceMin <= data.priceMax,
    { message: 'Minimum price must be less than or equal to maximum price' },
  );

export const addSeatsSchema = z.object({
  seats: z.coerce.number().int().positive('Seats must be at least 1'),
});

export const eventIdSchema = z.object({
  id: z.string().uuid('Invalid event ID'),
});

export const eventListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
