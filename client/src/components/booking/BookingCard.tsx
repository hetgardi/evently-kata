/**
 * BookingCard.tsx — Booking Summary Card
 *
 * Displays booking information, ticket quantity,
 * payment total and cancellation availability.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Booking } from "@/types/booking.types";
import type { Event } from "@/types/event.types";

interface BookingCardProps {
  booking: Booking;
  event?: Event;
  onCancel?: (bookingId: string) => void;
  isCancelling?: boolean;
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

export function BookingCard({
  booking,
  event,
  onCancel,
  isCancelling = false,
}: BookingCardProps) {
  const isConfirmed = booking.status === "CONFIRMED";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="truncate font-semibold text-neutral-950">
            {event?.name ?? `Event booking ${booking.eventId.slice(0, 8)}`}
          </h3>
          <p className="text-sm text-neutral-500">
            {event?.venue ?? `Event ID: ${booking.eventId}`}
          </p>
        </div>

        <Badge variant={isConfirmed ? "success" : "danger"}>
          {booking.status}
        </Badge>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-neutral-500">Tickets</p>
            <p className="mt-1 font-medium text-neutral-900">
              {booking.tickets}
            </p>
          </div>

          <div>
            <p className="text-neutral-500">Total amount</p>
            <p className="mt-1 font-medium text-neutral-900">
              {currencyFormatter.format(Number(booking.totalPrice))}
            </p>
          </div>

          <div>
            <p className="text-neutral-500">Booking date</p>
            <p className="mt-1 font-medium text-neutral-900">
              {formatDate(booking.bookedAt)}
            </p>
          </div>

          {event && (
            <div>
              <p className="text-neutral-500">Event date</p>
              <p className="mt-1 font-medium text-neutral-900">
                {formatDate(event.startsAt)}
              </p>
            </div>
          )}
        </div>
      </CardContent>

      {isConfirmed && onCancel && (
        <CardFooter className="justify-end">
          <Button
            variant="outline"
            size="sm"
            disabled={isCancelling}
            onClick={() => onCancel(booking.id)}
          >
            {isCancelling ? "Cancelling..." : "Cancel booking"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
