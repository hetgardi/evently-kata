/**
 * BookingDialog.tsx — Ticket Booking Dialog
 *
 * Displays event details, accepts a ticket quantity,
 * calculates the booking total and submits the selection
 * through a callback supplied by the parent component.
 */

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Event } from "@/types/event.types";

interface BookingDialogProps {
  event: Event;
  open: boolean;
  onClose: () => void;
  onConfirm: (tickets: number) => void;
  isSubmitting?: boolean;
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BookingDialog({
  event,
  open,
  onClose,
  onConfirm,
  isSubmitting = false,
}: BookingDialogProps) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    if (open) {
      setTickets(1);
    }
  }, [open, event.id]);

  if (!open) {
    return null;
  }

  const price = Number(event.price);
  const total = price * tickets;
  const hasAvailability = event.seatsAvailable > 0;

  const handleTicketChange = (value: string) => {
    const quantity = Number(value);

    if (!Number.isInteger(quantity)) {
      setTickets(1);
      return;
    }

    setTickets(
      Math.min(Math.max(quantity, 1), Math.max(event.seatsAvailable, 1)),
    );
  };

  const handleConfirm = () => {
    if (!hasAvailability || tickets > event.seatsAvailable || isSubmitting) {
      return;
    }

    onConfirm(tickets);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
        className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Ticket reservation
            </p>
            <h2
              id="booking-dialog-title"
              className="mt-2 text-xl font-semibold text-neutral-950"
            >
              {event.name}
            </h2>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ✕
          </Button>
        </div>

        <div className="mt-5 space-y-2 border-b border-neutral-200 pb-5 text-sm">
          <p className="text-neutral-600">{event.venue}</p>
          <p className="text-neutral-600">{formatDate(event.startsAt)}</p>
          <p className="font-medium text-neutral-950">
            {currencyFormatter.format(price)} per ticket
          </p>
        </div>

        <div className="mt-5 space-y-2">
          <label
            htmlFor="ticket-quantity"
            className="text-sm font-medium text-neutral-800"
          >
            Number of tickets
          </label>

          <Input
            id="ticket-quantity"
            type="number"
            min={1}
            max={event.seatsAvailable}
            value={tickets}
            disabled={!hasAvailability || isSubmitting}
            onChange={(event) => handleTicketChange(event.target.value)}
          />

          <p className="text-xs text-neutral-500">
            {event.seatsAvailable} seats currently available
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-lg bg-neutral-50 p-4">
          <span className="text-sm font-medium text-neutral-600">
            Total amount
          </span>
          <span className="text-lg font-semibold text-neutral-950">
            {currencyFormatter.format(total)}
          </span>
        </div>

        {!hasAvailability && (
          <p className="mt-3 text-sm text-red-600">
            No seats are currently available for this event.
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Close
          </Button>

          <Button
            className="flex-1"
            onClick={handleConfirm}
            disabled={!hasAvailability || isSubmitting}
          >
            {isSubmitting ? "Booking..." : "Confirm booking"}
          </Button>
        </div>
      </div>
    </div>
  );
}
