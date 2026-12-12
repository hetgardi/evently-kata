/**
 * event.types.ts — Event Contracts
 *
 * Defines event data, creation and update payloads,
 * and supported event search filters.
 */

export const EVENT_CATEGORIES = [
  "CONCERT",
  "CONFERENCE",
  "SPORTS",
  "THEATRE",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number | string;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventPayload {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export type UpdateEventPayload = Partial<
  Omit<CreateEventPayload, "seatsAvailable">
>;

export interface EventFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
  page?: number;
  limit?: number;
}

export interface AddSeatsPayload {
  seats: number;
}
