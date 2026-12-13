import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BookingService } from '../modules/booking/services/booking.service';
import { BookingRepository } from '../modules/booking/repository/booking.repository';

import {
  createBookingSchema,
  bookingIdSchema,
} from '../modules/booking/validation/booking.validation';

import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '../common/helpers/response/http-exception';

const mockBooking = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  userId: '550e8400-e29b-41d4-a716-446655440002',
  eventId: '550e8400-e29b-41d4-a716-446655440003',
  tickets: 2,
  totalPrice: '2998.00',
  status: 'CONFIRMED',
  bookedAt: new Date(),
  cancelledAt: null,
};

const validBookingInput = {
  userId: mockBooking.userId,
  eventId: mockBooking.eventId,
  tickets: 2,
};

// ==================================================
// BOOKING SERVICE TESTS
// ==================================================

describe('BookingService', () => {
  let bookingService: BookingService;

  beforeEach(() => {
    bookingService = new BookingService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ------------------------------------------------
  // CREATE BOOKING
  // ------------------------------------------------

  describe('create()', () => {
    it('should create a booking successfully', async () => {
      const createSpy = vi.spyOn(BookingRepository.prototype, 'create').mockResolvedValue({
        type: 'SUCCESS',
        data: mockBooking,
      } as any);

      const result = await bookingService.create(validBookingInput);

      expect(result).toEqual(mockBooking);

      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(createSpy).toHaveBeenCalledWith(validBookingInput);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      vi.spyOn(BookingRepository.prototype, 'create').mockResolvedValue({
        type: 'EVENT_NOT_FOUND',
      } as any);

      await expect(bookingService.create(validBookingInput)).rejects.toThrow(NotFoundException);
    });

    it('should reject booking when event has already started', async () => {
      vi.spyOn(BookingRepository.prototype, 'create').mockResolvedValue({
        type: 'EVENT_STARTED',
      } as any);

      await expect(bookingService.create(validBookingInput)).rejects.toThrow(BadRequestException);
    });

    it('should reject booking when insufficient seats are available', async () => {
      vi.spyOn(BookingRepository.prototype, 'create').mockResolvedValue({
        type: 'INSUFFICIENT_SEATS',
      } as any);

      await expect(bookingService.create(validBookingInput)).rejects.toThrow(BadRequestException);
    });
  });

  // ------------------------------------------------
  // FIND MY BOOKINGS
  // ------------------------------------------------

  describe('findMyBookings()', () => {
    it('should return bookings belonging to the requested user', async () => {
      const bookings = [mockBooking];

      const findSpy = vi
        .spyOn(BookingRepository.prototype, 'findByUserId')
        .mockResolvedValue(bookings as any);

      const result = await bookingService.findMyBookings(mockBooking.userId);

      expect(result).toEqual(bookings);

      expect(findSpy).toHaveBeenCalledTimes(1);
      expect(findSpy).toHaveBeenCalledWith(mockBooking.userId);
    });

    it('should return an empty array when the user has no bookings', async () => {
      vi.spyOn(BookingRepository.prototype, 'findByUserId').mockResolvedValue([]);

      const result = await bookingService.findMyBookings(mockBooking.userId);

      expect(result).toEqual([]);
    });
  });

  // ------------------------------------------------
  // CANCEL BOOKING
  // ------------------------------------------------

  describe('cancel()', () => {
    it('should cancel a booking successfully', async () => {
      const cancelledBooking = {
        ...mockBooking,
        status: 'CANCELLED',
        cancelledAt: new Date(),
      };

      const cancelSpy = vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'SUCCESS',
        data: cancelledBooking,
      } as any);

      const result = await bookingService.cancel(mockBooking.id, mockBooking.userId);

      expect(result).toEqual(cancelledBooking);

      expect(cancelSpy).toHaveBeenCalledTimes(1);
      expect(cancelSpy).toHaveBeenCalledWith(mockBooking.id, mockBooking.userId);
    });

    it('should throw NotFoundException when booking does not exist', async () => {
      vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'BOOKING_NOT_FOUND',
      } as any);

      await expect(bookingService.cancel(mockBooking.id, mockBooking.userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when associated event does not exist', async () => {
      vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'EVENT_NOT_FOUND',
      } as any);

      await expect(bookingService.cancel(mockBooking.id, mockBooking.userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should prevent users from cancelling another users booking', async () => {
      vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'NOT_OWNER',
      } as any);

      await expect(
        bookingService.cancel(mockBooking.id, '550e8400-e29b-41d4-a716-446655440099'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should reject cancellation of an already cancelled booking', async () => {
      vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'ALREADY_CANCELLED',
      } as any);

      await expect(bookingService.cancel(mockBooking.id, mockBooking.userId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should reject cancellation after the event has started', async () => {
      vi.spyOn(BookingRepository.prototype, 'cancel').mockResolvedValue({
        type: 'EVENT_STARTED',
      } as any);

      await expect(bookingService.cancel(mockBooking.id, mockBooking.userId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});

// ==================================================
// BOOKING VALIDATION TESTS
// ==================================================

describe('Booking Validation', () => {
  // ------------------------------------------------
  // CREATE BOOKING SCHEMA
  // ------------------------------------------------

  describe('createBookingSchema', () => {
    it('should accept a valid positive ticket count', () => {
      expect(
        createBookingSchema.safeParse({
          tickets: 2,
        }).success,
      ).toBe(true);
    });

    it('should coerce numeric string into a number', () => {
      const result = createBookingSchema.safeParse({
        tickets: '2',
      });

      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.tickets).toBe(2);
      }
    });

    it('should reject zero tickets', () => {
      expect(
        createBookingSchema.safeParse({
          tickets: 0,
        }).success,
      ).toBe(false);
    });

    it('should reject negative ticket counts', () => {
      expect(
        createBookingSchema.safeParse({
          tickets: -2,
        }).success,
      ).toBe(false);
    });

    it('should reject fractional ticket counts', () => {
      expect(
        createBookingSchema.safeParse({
          tickets: 1.5,
        }).success,
      ).toBe(false);
    });

    it('should reject missing ticket count', () => {
      expect(createBookingSchema.safeParse({}).success).toBe(false);
    });
  });

  // ------------------------------------------------
  // BOOKING ID SCHEMA
  // ------------------------------------------------

  describe('bookingIdSchema', () => {
    it('should accept a valid UUID', () => {
      expect(
        bookingIdSchema.safeParse({
          id: mockBooking.id,
        }).success,
      ).toBe(true);
    });

    it('should reject an invalid booking ID', () => {
      expect(
        bookingIdSchema.safeParse({
          id: 'invalid-booking-id',
        }).success,
      ).toBe(false);
    });
  });
});
