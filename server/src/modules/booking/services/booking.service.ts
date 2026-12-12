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

        return result.data;

  }
}
