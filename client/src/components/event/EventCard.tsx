/**
 * EventCard.tsx — Event Summary Card
 *
 * Displays event information, ticket availability and price.
 * Supports optional booking and administrative actions.
 */

import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Event } from "@/types/event.types";

interface EventCardProps {
  event: Event;
  onBook?: (event: Event) => void;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
  onAddSeats?: (event: Event) => void;
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function EventCard({
  event,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventCardProps) {
  const isAvailable = event.seatsAvailable > 0;

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <Badge>{event.category}</Badge>
          <span className="text-xs font-medium text-neutral-500">
            {event.code}
          </span>
        </div>

        <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
          {event.name}
        </h2>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <div className="flex items-start gap-2 text-sm text-neutral-600">
          <MapPin size={17} className="mt-0.5 shrink-0 text-neutral-400" />
          <span>{event.venue}</span>
        </div>

        <div className="flex items-start gap-2 text-sm text-neutral-600">
          <CalendarDays
            size={17}
            className="mt-0.5 shrink-0 text-neutral-400"
          />
          <span>{formatDate(event.startsAt)}</span>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
          <div>
            <p className="text-xs text-neutral-500">Ticket price</p>
            <p className="mt-1 text-lg font-semibold text-neutral-950">
              {currencyFormatter.format(Number(event.price))}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-neutral-500">Availability</p>
            <p
              className={`mt-1 text-sm font-medium ${
                isAvailable ? "text-neutral-900" : "text-red-600"
              }`}
            >
              {isAvailable ? `${event.seatsAvailable} seats` : "Sold out"}
            </p>
          </div>
        </div>
      </CardContent>

      {(onBook || onEdit || onDelete || onAddSeats) && (
        <CardFooter className="flex-wrap justify-end">
          {onAddSeats && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddSeats(event)}
            >
              <Ticket size={15} />
              Add seats
            </Button>
          )}

          {onEdit && (
            <Button variant="outline" size="sm" onClick={() => onEdit(event)}>
              Edit
            </Button>
          )}

          {onDelete && (
            <Button variant="danger" size="sm" onClick={() => onDelete(event)}>
              Delete
            </Button>
          )}

          {onBook && (
            <Button
              size="sm"
              disabled={!isAvailable}
              onClick={() => onBook(event)}
            >
              Book tickets
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
