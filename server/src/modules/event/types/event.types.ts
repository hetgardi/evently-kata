/**
 * modules/event/types/event.types.ts — Event Types
 *
 * Defines the types used for creating, updating, and searching events.
 */

export const EVENT_CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface CreateEventInput {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<Omit<CreateEventInput, 'seatsAvailable'>>;

export interface SearchEventsInput {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  dateFrom?: Date;
  dateTo?: Date;
  priceMin?: number;
  priceMax?: number;
  page: number;
  limit: number;
}
