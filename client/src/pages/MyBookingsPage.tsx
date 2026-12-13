import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { BookingCard } from "@/components/booking/BookingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBookings, useCancelBooking } from "@/hooks/useBookings";
import { getApiErrorMessage } from "@/lib/api-error";

export function MyBookingsPage() {
  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useMyBookings();

  const cancelBooking = useCancelBooking();

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      await cancelBooking.mutateAsync(bookingId);
    } catch {
      // Mutation error is displayed below.
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-neutral-200 bg-white p-5"
          >
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-3 h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
          Your activity
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
          My bookings
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Manage your reservations and keep track of your tickets.
        </p>
      </div>

      {isError && (
        <Alert variant="danger" title="Unable to load bookings">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {getApiErrorMessage(error)}
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </Alert>
      )}

      {cancelBooking.isError && (
        <Alert variant="danger" title="Cancellation failed">
          {getApiErrorMessage(cancelBooking.error)}
        </Alert>
      )}

      {!isError && bookings.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-neutral-950">
            No bookings yet
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Your event reservations will appear here.
          </p>
        </div>
      )}

      {!isError && bookings.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
              isCancelling={cancelBooking.isPending}
            />
          ))}
        </div>
      )}
    </section>
  );
}
