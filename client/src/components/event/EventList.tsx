/**
 * EventList.tsx — Event Listing Component
 *
 * Fetches and displays upcoming events using TanStack Query.
 * Supports server-side search and filtering, and delegates
 * event actions to the parent component.
 */

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EventCard } from "@/components/event/EventCard";
import { EventFilters } from "@/components/event/EventFilters";
import { useSearchEvents } from "@/hooks/useEvents";
import { getApiErrorMessage } from "@/lib/api-error";
import type {
  Event,
  EventFilters as EventFilterValues,
} from "@/types/event.types";

interface EventListProps {
  onBook?: (event: Event) => void;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
  onAddSeats?: (event: Event) => void;
}

const INITIAL_FILTERS: EventFilterValues = {
  page: 1,
  limit: 12,
};

export function EventList({
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventListProps) {
  const [filters, setFilters] = useState<EventFilterValues>(INITIAL_FILTERS);

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useSearchEvents(filters);

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS });
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Discover experiences
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950">
            Upcoming events
          </h1>

          <p className="text-sm text-neutral-500">
            Find your next experience and reserve your tickets.
          </p>
        </div>

        {!isLoading && !isError && (
          <p className="text-sm text-neutral-500">
            {events.length} {events.length === 1 ? "event" : "events"} found
          </p>
        )}
      </div>

      <EventFilters
        filters={filters}
        onApply={setFilters}
        onReset={handleReset}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5"
            >
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <Alert variant="danger" title="Unable to load events">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{getApiErrorMessage(error)}</span>

            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBook={onBook}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddSeats={onAddSeats}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-neutral-950">
            No events found
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Try changing your search criteria or clearing the filters.
          </p>

          <Button variant="outline" className="mt-5" onClick={handleReset}>
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}
