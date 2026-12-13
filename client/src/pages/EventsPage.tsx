import { useState } from "react";
import { EventList } from "@/components/event/EventList";
import { BookingDialog } from "@/components/booking/BookingDialog";
import { Alert } from "@/components/ui/alert";
import { useCreateBooking } from "@/hooks/useBookings";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Event } from "@/types/event.types";

export function EventsPage() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const createBooking = useCreateBooking();

  const handleBooking = async (tickets: number) => {
    if (!selectedEvent) return;

    try {
      await createBooking.mutateAsync({
        eventId: selectedEvent.id,
        payload: { tickets },
      });

      setSelectedEvent(null);
    } catch {
      // Mutation error is displayed below.
    }
  };

  return (
    <div className="space-y-6">
      {createBooking.isError && (
        <Alert variant="danger" title="Booking failed">
          {getApiErrorMessage(createBooking.error)}
        </Alert>
      )}

      <EventList onBook={setSelectedEvent} />

      {selectedEvent && (
        <BookingDialog
          event={selectedEvent}
          open={true}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleBooking}
          isSubmitting={createBooking.isPending}
        />
      )}
    </div>
  );
}
