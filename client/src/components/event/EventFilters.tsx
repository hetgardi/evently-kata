/**
 * EventFilters.tsx — Event Search and Filter Controls
 *
 * Collects event search criteria and submits them to the
 * parent component for server-side filtering.
 */

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventFilters as EventFilterValues,
} from "@/types/event.types";

interface EventFiltersProps {
  filters: EventFilterValues;
  onApply: (filters: EventFilterValues) => void;
  onReset: () => void;
}

const selectClassName =
  "h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10";

export function EventFilters({ filters, onApply, onReset }: EventFiltersProps) {
  const [draft, setDraft] = useState<EventFilterValues>(filters);

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const updateFilter = <K extends keyof EventFilterValues>(
    key: K,
    value: EventFilterValues[K],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onApply({ ...draft, page: 1 });
  };

  const handleReset = () => {
    setDraft({ page: 1, limit: filters.limit ?? 12 });
    onReset();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-neutral-200 bg-white p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <label htmlFor="event-search" className="text-sm font-medium">
            Search events
          </label>
          <Input
            id="event-search"
            placeholder="Event name or keyword"
            value={draft.q ?? ""}
            onChange={(event) =>
              updateFilter("q", event.target.value || undefined)
            }
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="event-category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="event-category"
            className={selectClassName}
            value={draft.category ?? ""}
            onChange={(event) =>
              updateFilter(
                "category",
                (event.target.value || undefined) as EventCategory | undefined,
              )
            }
          >
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="event-venue" className="text-sm font-medium">
            Venue
          </label>
          <Input
            id="event-venue"
            placeholder="Search by venue"
            value={draft.venue ?? ""}
            onChange={(event) =>
              updateFilter("venue", event.target.value || undefined)
            }
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="date-from" className="text-sm font-medium">
            From date
          </label>
          <Input
            id="date-from"
            type="date"
            value={draft.dateFrom ?? ""}
            onChange={(event) =>
              updateFilter("dateFrom", event.target.value || undefined)
            }
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="date-to" className="text-sm font-medium">
            To date
          </label>
          <Input
            id="date-to"
            type="date"
            value={draft.dateTo ?? ""}
            onChange={(event) =>
              updateFilter("dateTo", event.target.value || undefined)
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label htmlFor="price-min" className="text-sm font-medium">
              Min price
            </label>
            <Input
              id="price-min"
              type="number"
              min="0"
              placeholder="₹ Min"
              value={draft.priceMin ?? ""}
              onChange={(event) =>
                updateFilter(
                  "priceMin",
                  event.target.value ? Number(event.target.value) : undefined,
                )
              }
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="price-max" className="text-sm font-medium">
              Max price
            </label>
            <Input
              id="price-max"
              type="number"
              min="0"
              placeholder="₹ Max"
              value={draft.priceMax ?? ""}
              onChange={(event) =>
                updateFilter(
                  "priceMax",
                  event.target.value ? Number(event.target.value) : undefined,
                )
              }
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button variant="outline" type="button" onClick={handleReset}>
          Reset
        </Button>
        <Button type="submit">Apply filters</Button>
      </div>
    </form>
  );
}
