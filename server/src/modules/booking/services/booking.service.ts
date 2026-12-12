/**
 * modules/booking/services/booking.service.ts
 *
 * Handles booking business logic and application-level errors.
 */

import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '../../../common/helpers/response/http-exception';

import { BookingRepository } from '../repository/booking.repository';
import { CreateBookingInput } from '../types/booking.types';

export class BookingService {
  private bookingRepo = new BookingRepository();

  async create(data: CreateBookingInput) {
    const result = await this.bookingRepo.create(data);

    switch (result.type) {
      case 'EVENT_NOT_FOUND':
        throw new NotFoundException('Event not found');

      case 'EVENT_STARTED':
        throw new BadRequestException('This event has already started');

      case 'INSUFFICIENT_SEATS':
        throw new BadRequestException('Not enough seats available');

      case 'SUCCESS':
        return result.data;
    }
  }

  async findMyBookings(userId: string) {
    return this.bookingRepo.findByUserId(userId);
  }

  async cancel(bookingId: string, userId: string) {
    const result = await this.bookingRepo.cancel(bookingId, userId);

    switch (result.type) {
      case 'BOOKING_NOT_FOUND':
      case 'EVENT_NOT_FOUND':
        throw new NotFoundException('Booking not found');

      case 'NOT_OWNER':
        throw new ForbiddenException('You are not authorized to cancel this booking');

      case 'ALREADY_CANCELLED':
        throw new BadRequestException('Booking is already cancelled');

      case 'EVENT_STARTED':
        throw new BadRequestException('Booking cannot be cancelled after the event starts');

      case 'SUCCESS':
        return result.data;
    }
  }
}
