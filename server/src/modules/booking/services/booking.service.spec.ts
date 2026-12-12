import { BookingService } from './booking.service';
import { BookingRepository } from '../repository/booking.repository';

jest.mock('../repository/booking.repository', () => ({
  BookingRepository: jest.fn().mockImplementation(() => ({
    create: jest.fn(),
    findByUserId: jest.fn(),
    cancel: jest.fn(),
  })),
}));

describe('BookingService', () => {
  let bookingService: BookingService;

  let mockBookingRepo: {
    create: jest.Mock;
    findByUserId: jest.Mock;
    cancel: jest.Mock;
  };

  const bookingInput = {
    userId: 'user-123',
    eventId: 'event-123',
    tickets: 2,
  };

  const mockBooking = {
    id: 'booking-123',
    userId: 'user-123',
    eventId: 'event-123',
    tickets: 2,
    totalPrice: '2998.00',
    status: 'CONFIRMED',
    bookedAt: new Date('2026-12-13T10:00:00.000Z'),
    cancelledAt: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    bookingService = new BookingService();

    const instances = (BookingRepository as unknown as jest.Mock).mock.results;

    mockBookingRepo = instances[instances.length - 1].value;
  });

  describe('create()', () => {
    it('should create a booking successfully', async () => {
      mockBookingRepo.create.mockResolvedValue({
        type: 'SUCCESS',
        data: mockBooking,
      });

      const result = await bookingService.create(bookingInput);

      expect(mockBookingRepo.create).toHaveBeenCalledWith(bookingInput);
      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      mockBookingRepo.create.mockResolvedValue({
        type: 'EVENT_NOT_FOUND',
      });

      await expect(bookingService.create(bookingInput)).rejects.toThrow('Event not found');
    });

    it('should throw BadRequestException when event has already started', async () => {
      mockBookingRepo.create.mockResolvedValue({
        type: 'EVENT_STARTED',
      });

      await expect(bookingService.create(bookingInput)).rejects.toThrow(
        'This event has already started',
      );
    });

    it('should throw BadRequestException when insufficient seats are available', async () => {
      mockBookingRepo.create.mockResolvedValue({
        type: 'INSUFFICIENT_SEATS',
      });

      await expect(bookingService.create(bookingInput)).rejects.toThrow(
        'Not enough seats available',
      );
    });

    it('should propagate repository errors', async () => {
      mockBookingRepo.create.mockRejectedValue(new Error('Database transaction failed'));

      await expect(bookingService.create(bookingInput)).rejects.toThrow(
        'Database transaction failed',
      );
    });
  });
});

describe('findMyBookings()', () => {
  const userId = 'user-123';

  const mockBookings = [
    {
      id: 'booking-123',
      userId,
      eventId: 'event-123',
      tickets: 2,
      totalPrice: '2998.00',
      status: 'CONFIRMED',
    },
    {
      id: 'booking-456',
      userId,
      eventId: 'event-456',
      tickets: 1,
      totalPrice: '999.00',
      status: 'CANCELLED',
    },
  ];

  it('should return all bookings belonging to the user', async () => {
    mockBookingRepo.findByUserId.mockResolvedValue(mockBookings);

    const result = await bookingService.findMyBookings(userId);

    expect(mockBookingRepo.findByUserId).toHaveBeenCalledWith(userId);
    expect(result).toEqual(mockBookings);
  });

  it('should return an empty array when the user has no bookings', async () => {
    mockBookingRepo.findByUserId.mockResolvedValue([]);

    const result = await bookingService.findMyBookings(userId);

    expect(result).toEqual([]);
    expect(mockBookingRepo.findByUserId).toHaveBeenCalledWith(userId);
  });

  it('should propagate repository errors', async () => {
    mockBookingRepo.findByUserId.mockRejectedValue(
      new Error('Database query failed'),
    );

    await expect(
      bookingService.findMyBookings(userId),
    ).rejects.toThrow('Database query failed');
  });
});


describe('cancel()', () => {
  const bookingId = 'booking-123';
  const userId = 'user-123';

  const mockCancelledBooking = {
    id: bookingId,
    userId,
    eventId: 'event-123',
    tickets: 2,
    totalPrice: '2998.00',
    status: 'CANCELLED',
    cancelledAt: new Date('2026-12-13T10:00:00.000Z'),
  };

  it('should cancel a booking successfully', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'SUCCESS',
      data: mockCancelledBooking,
    });

    const result = await bookingService.cancel(bookingId, userId);

    expect(mockBookingRepo.cancel).toHaveBeenCalledWith(bookingId, userId);
    expect(result).toEqual(mockCancelledBooking);
  });

  it('should throw NotFoundException when booking does not exist', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'BOOKING_NOT_FOUND',
    });

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow('Booking not found');
  });

  it('should throw NotFoundException when associated event does not exist', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'EVENT_NOT_FOUND',
    });

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow('Booking not found');
  });

  it('should throw ForbiddenException when user is not the booking owner', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'NOT_OWNER',
    });

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow(
      'You are not authorized to cancel this booking',
    );
  });

  it('should throw BadRequestException when booking is already cancelled', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'ALREADY_CANCELLED',
    });

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow(
      'Booking is already cancelled',
    );
  });

  it('should throw BadRequestException when event has already started', async () => {
    mockBookingRepo.cancel.mockResolvedValue({
      type: 'EVENT_STARTED',
    });

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow(
      'Booking cannot be cancelled after the event starts',
    );
  });

  it('should propagate repository errors', async () => {
    mockBookingRepo.cancel.mockRejectedValue(new Error('Database transaction failed'));

    await expect(bookingService.cancel(bookingId, userId)).rejects.toThrow(
      'Database transaction failed',
    );
  });
});