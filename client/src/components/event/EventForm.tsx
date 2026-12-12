/**
 * EventForm.tsx — Event Creation and Editing Form
 *
 * Provides validated event management fields.
 * Supports both creating a new event and editing an existing one.
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EVENT_CATEGORIES,
  type CreateEventPayload,
  type Event,
} from "@/types/event.types";

const eventSchema = z.object({
  code: z.string().trim().min(1, "Event code is required").max(50),
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(150),
  venue: z
    .string()
    .trim()
    .min(2, "Venue must contain at least 2 characters")
    .max(200),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: z.string().min(1, "Event date is required"),
  price: z
    .string()
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      "Price must be greater than zero",
    ),
  seatsAvailable: z
    .string()
    .refine(
      (value) => /^\d+$/.test(value),
      "Seats must be a non-negative whole number",
    ),
});

type EventFormValues = z.infer<typeof eventSchema>;

interface EventFormProps {
  initialEvent?: Event;
  onSubmit: (payload: CreateEventPayload) => void | Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

function toDateTimeLocal(value?: string): string {
  if (!value) return "";

  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60_000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

export function EventForm({
  initialEvent,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: EventFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      code: initialEvent?.code ?? "",
      name: initialEvent?.name ?? "",
      venue: initialEvent?.venue ?? "",
      category: initialEvent?.category ?? "CONCERT",
      startsAt: toDateTimeLocal(initialEvent?.startsAt),
      price: initialEvent ? String(initialEvent.price) : "",
      seatsAvailable: initialEvent ? String(initialEvent.seatsAvailable) : "",
    },
  });

  useEffect(() => {
    reset({
      code: initialEvent?.code ?? "",
      name: initialEvent?.name ?? "",
      venue: initialEvent?.venue ?? "",
      category: initialEvent?.category ?? "CONCERT",
      startsAt: toDateTimeLocal(initialEvent?.startsAt),
      price: initialEvent ? String(initialEvent.price) : "",
      seatsAvailable: initialEvent ? String(initialEvent.seatsAvailable) : "",
    });
  }, [initialEvent, reset]);

  const submitForm = async (values: EventFormValues) => {
    await onSubmit({
      code: values.code,
      name: values.name,
      venue: values.venue,
      category: values.category,
      startsAt: new Date(values.startsAt).toISOString(),
      price: Number(values.price),
      seatsAvailable: Number(values.seatsAvailable),
    });
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="code" className="text-sm font-medium">
            Event code
          </label>
          <Input
            id="code"
            placeholder="EVT-001"
            invalid={Boolean(errors.code)}
            {...register("code")}
          />
          {errors.code && (
            <p className="text-xs text-red-600">{errors.code.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Event name
          </label>
          <Input
            id="name"
            placeholder="Event name"
            invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="venue" className="text-sm font-medium">
            Venue
          </label>
          <Input
            id="venue"
            placeholder="Event venue"
            invalid={Boolean(errors.venue)}
            {...register("venue")}
          />
          {errors.venue && (
            <p className="text-xs text-red-600">{errors.venue.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            className="h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
            {...register("category")}
          >
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="startsAt" className="text-sm font-medium">
            Event date and time
          </label>
          <Input
            id="startsAt"
            type="datetime-local"
            invalid={Boolean(errors.startsAt)}
            {...register("startsAt")}
          />
          {errors.startsAt && (
            <p className="text-xs text-red-600">{errors.startsAt.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="price" className="text-sm font-medium">
            Ticket price (INR)
          </label>
          <Input
            id="price"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="499"
            invalid={Boolean(errors.price)}
            {...register("price")}
          />
          {errors.price && (
            <p className="text-xs text-red-600">{errors.price.message}</p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="seatsAvailable" className="text-sm font-medium">
            Available seats
          </label>
          <Input
            id="seatsAvailable"
            type="number"
            min="0"
            step="1"
            placeholder="100"
            invalid={Boolean(errors.seatsAvailable)}
            {...register("seatsAvailable")}
          />
          {errors.seatsAvailable && (
            <p className="text-xs text-red-600">
              {errors.seatsAvailable.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : initialEvent
              ? "Save changes"
              : "Create event"}
        </Button>
      </div>
    </form>
  );
}
