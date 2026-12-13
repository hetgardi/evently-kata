import { useState } from "react";
import { EventList } from "@/components/event/EventList";
import { EventForm } from "@/components/event/EventForm";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useAddEventSeats,
} from "@/hooks/useEvents";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Event } from "@/types/event.types";

export function AdminPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [seatEvent, setSeatEvent] = useState<Event | null>(null);
  const [seats, setSeats] = useState("10");
  const [error, setError] = useState("");

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const addSeats = useAddEventSeats();

  const isSubmitting = createEvent.isPending || updateEvent.isPending;

  const resetForm = () => {
    setShowForm(false);
    setEditingEvent(null);
  };

  const handleSubmit = async (
    payload: Parameters<typeof createEvent.mutateAsync>[0],
  ) => {
    setError("");

    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({
          eventId: editingEvent.id,
          payload,
        });
      } else {
        await createEvent.mutateAsync(payload);
      }

      resetForm();
    } catch (error) {
      setError(getApiErrorMessage(error));
    }
  };

  const handleDelete = async (event: Event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteEvent.mutateAsync(event.id);
    } catch (error) {
      setError(getApiErrorMessage(error));
    }
  };

  const handleAddSeats = async () => {
    if (!seatEvent) return;

    const quantity = Number(seats);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Please enter a valid positive number of seats.");
      return;
    }

    setError("");

    try {
      await addSeats.mutateAsync({
        eventId: seatEvent.id,
        payload: { seats: quantity },
      });

      setSeatEvent(null);
      setSeats("10");
    } catch (error) {
      setError(getApiErrorMessage(error));
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Administration
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
            Manage events
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Create events and manage ticket availability.
          </p>
        </div>

        {!showForm && !editingEvent && (
          <Button onClick={() => setShowForm(true)}>Create event</Button>
        )}
      </div>

      {error && (
        <Alert variant="danger" title="Action failed">
          {error}
        </Alert>
      )}

      {(showForm || editingEvent) && (
        <div className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-950">
              {editingEvent ? "Update event" : "Create new event"}
            </h2>

            <Button variant="ghost" onClick={resetForm}>
              Close
            </Button>
          </div>

          <EventForm
            initialEvent={editingEvent ?? undefined}
            onSubmit={handleSubmit}
            onCancel={resetForm}
            isSubmitting={isSubmitting}
          />
        </div>
      )}

      {seatEvent && (
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="font-semibold text-neutral-950">
            Add seats — {seatEvent.name}
          </h2>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-full max-w-xs space-y-2">
              <label htmlFor="additional-seats" className="text-sm font-medium">
                Additional seats
              </label>

              <Input
                id="additional-seats"
                type="number"
                min={1}
                step={1}
                value={seats}
                onChange={(event) => setSeats(event.target.value)}
              />
            </div>

            <Button onClick={handleAddSeats} disabled={addSeats.isPending}>
              {addSeats.isPending ? "Adding..." : "Add seats"}
            </Button>

            <Button variant="outline" onClick={() => setSeatEvent(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <EventList
        onEdit={(event) => {
          setShowForm(false);
          setSeatEvent(null);
          setEditingEvent(event);
        }}
        onDelete={handleDelete}
        onAddSeats={(event) => {
          setShowForm(false);
          setEditingEvent(null);
          setSeatEvent(event);
        }}
      />
    </section>
  );
}
