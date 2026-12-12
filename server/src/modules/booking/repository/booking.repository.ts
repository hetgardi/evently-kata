/**
 * modules/booking/repository/booking.repository.ts
 *
 * Handles database operations for bookings.
 * Manages seat allocation and restoration transactionally.
 */

import { db } from '../../../database';
import { BookingOperationResult, CreateBookingInput } from '../types/booking.types';

const bookingFields = [
  'id',
  'userId',
  'eventId',
  'tickets',
  'totalPrice',
  'status',
  'bookedAt',
  'cancelledAt',
  'createdAt',
  'updatedAt',
] as const;

export class BookingRepository {
  async create(data: CreateBookingInput): Promise<BookingOperationResult<any>> {
    return db.transaction(async (tx) => {
      const event = await tx.orm.public.Event.whereUnique({ id: data.eventId })
        .where({ deletedAt: null })
        .forUpdate()
        .first();

      if (!event) {
        return { type: 'EVENT_NOT_FOUND' };
      }

      if (event.startsAt <= new Date()) {
        return { type: 'EVENT_STARTED' };
      }

      if (event.seatsAvailable < data.tickets) {
        return { type: 'INSUFFICIENT_SEATS' };
      }

      const booking = await tx.orm.public.Booking.select(...bookingFields).create({
        userId: data.userId,
        eventId: data.eventId,
        tickets: data.tickets,
        totalPrice: (Number(event.price) * data.tickets).toFixed(2),
        status: 'CONFIRMED',
      });

      await tx.orm.public.Event.whereUnique({ id: data.eventId }).update({
        seatsAvailable: event.seatsAvailable - data.tickets,
      });

      return {
        type: 'SUCCESS',
        data: booking,
      };
    });
  }

  async findByUserId(userId: string) {
    return db.orm.public.Booking.where({
      userId,
      deletedAt: null,
    })
      .orderBy((booking) => booking.bookedAt.desc())
      .select(...bookingFields)
      .all();
  }

  async cancel(bookingId: string, userId: string): Promise<BookingOperationResult<any>> {
    return db.transaction(async (tx) => {
      const booking = await tx.orm.public.Booking.whereUnique({ id: bookingId })
        .where({ deletedAt: null })
        .forUpdate()
        .first();

      if (!booking) {
        return { type: 'BOOKING_NOT_FOUND' };
      }

      if (booking.userId !== userId) {
        return { type: 'NOT_OWNER' };
      }

      if (booking.status === 'CANCELLED') {
        return { type: 'ALREADY_CANCELLED' };
      }

      const event = await tx.orm.public.Event.whereUnique({ id: booking.eventId })
        .where({ deletedAt: null })
        .forUpdate()
        .first();

      if (!event) {
        return { type: 'EVENT_NOT_FOUND' };
      }

      if (event.startsAt <= new Date()) {
        return { type: 'EVENT_STARTED' };
      }

      const cancelledBooking = await tx.orm.public.Booking.whereUnique({ id: bookingId })
        .select(...bookingFields)
        .update({
          status: 'CANCELLED',
          cancelledAt: new Date(),
        });

      await tx.orm.public.Event.whereUnique({ id: booking.eventId }).update({
        seatsAvailable: event.seatsAvailable + booking.tickets,
      });

      return {
        type: 'SUCCESS',
        data: cancelledBooking,
      };
    });
  }
}
