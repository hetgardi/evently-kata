import { EventService } from './event.service';
import { EventRepository } from '../repository/event.repository';

import { ConflictException } from '../../../common/helpers/response/http-exception';

jest.mock('../repository/event.repository', () => ({
  EventRepository: jest.fn().mockImplementation(() => ({
    findByCode: jest.fn(),
    create: jest.fn(),
  })),
  
}));


describe('EventService - Unit Tests', () => {
  let eventService: EventService;
  let mockEventRepo: {
    findByCode: jest.Mock;
    create: jest.Mock;
  };

  const createEventInput = {
    code: 'tech-2027-001',
    name: 'Tech Conference 2027',
    venue: 'Ahmedabad Convention Centre',
    category: 'CONFERENCE',
    startsAt: new Date('2027-03-20T10:00:00.000Z'),
    price: 1499,
    seatsAvailable: 250,
  };

  const mockEvent = {
    id: 'event-123',
    ...createEventInput,
    code: 'TECH-2027-001',
    createdAt: new Date('2026-12-13T10:00:00Z'),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    eventService = new EventService();

    mockEventRepo = (EventRepository as unknown as jest.Mock).mock.results[0].value;
  });

  describe('create()', () => {
    it('should create an event successfully with valid data', async () => {
      mockEventRepo.findByCode.mockResolvedValue(null);
      mockEventRepo.create.mockResolvedValue(mockEvent);

      const result = await eventService.create(createEventInput);

      expect(mockEventRepo.findByCode).toHaveBeenCalledWith('TECH-2027-001');

      expect(mockEventRepo.create).toHaveBeenCalledWith({
        ...createEventInput,
        code: 'TECH-2027-001',
      });

      expect(result).toEqual(mockEvent);
    });

    it('should normalize event code by trimming whitespace and converting to uppercase', async () => {
      mockEventRepo.findByCode.mockResolvedValue(null);
      mockEventRepo.create.mockResolvedValue(mockEvent);

      await eventService.create({
        ...createEventInput,
        code: '  tech-2027-001  ',
      });

      expect(mockEventRepo.findByCode).toHaveBeenCalledWith('TECH-2027-001');

      expect(mockEventRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'TECH-2027-001',
        }),
      );
    });

    it('should throw ConflictException if event code already exists', async () => {
      mockEventRepo.findByCode.mockResolvedValue(mockEvent);

      await expect(eventService.create(createEventInput)).rejects.toThrow(ConflictException);

      expect(mockEventRepo.create).not.toHaveBeenCalled();
    });

    it('should reject an event with a past start date', async () => {
      const pastEvent = {
        ...createEventInput,
        startsAt: new Date('2020-01-01T10:00:00.000Z'),
      };

      await expect(eventService.create(pastEvent)).rejects.toThrow();

      expect(mockEventRepo.findByCode).not.toHaveBeenCalled();
      expect(mockEventRepo.create).not.toHaveBeenCalled();
    });

    it('should propagate repository errors while checking event code', async () => {
      mockEventRepo.findByCode.mockRejectedValue(new Error('Database unavailable'));

      await expect(eventService.create(createEventInput)).rejects.toThrow('Database unavailable');

      expect(mockEventRepo.create).not.toHaveBeenCalled();
    });

    it('should propagate repository errors while creating an event', async () => {
      mockEventRepo.findByCode.mockResolvedValue(null);

      mockEventRepo.create.mockRejectedValue(new Error('Database insert failed'));

      await expect(eventService.create(createEventInput)).rejects.toThrow('Database insert failed');
    });
  });
});

describe('search()', () => {
  const searchFilters = {
    query: 'tech',
    category: 'CONFERENCE' as const,
    page: 1,
    limit: 10,
  };

  const mockSearchResults = [
    {
      id: 'event-123',
      code: 'TECH-2027-001',
      name: 'Tech Conference 2027',
      venue: 'Ahmedabad Convention Centre',
      category: 'CONFERENCE',
      startsAt: new Date('2027-03-20T10:00:00.000Z'),
      price: 1499,
      seatsAvailable: 250,
    },
  ];

  it('should return events matching the search filters', async () => {
    mockEventRepo.search.mockResolvedValue(mockSearchResults);

    const result = await eventService.search(searchFilters);

    expect(mockEventRepo.search).toHaveBeenCalledWith(searchFilters);
    expect(result).toEqual(mockSearchResults);
  });

  it('should return an empty array when no events match', async () => {
    mockEventRepo.search.mockResolvedValue([]);

    const result = await eventService.search(searchFilters);

    expect(result).toEqual([]);
    expect(mockEventRepo.search).toHaveBeenCalledWith(searchFilters);
  });

  it('should propagate repository errors', async () => {
    const error = new Error('Database connection failed');

    mockEventRepo.search.mockRejectedValue(error);

    await expect(eventService.search(searchFilters)).rejects.toThrow('Database connection failed');
  });
});

describe('update()', () => {
  const eventId = 'event-123';

  const existingEvent = {
    id: eventId,
    code: 'TECH-2027-001',
    name: 'Tech Conference 2027',
    venue: 'Ahmedabad Convention Centre',
    category: 'CONFERENCE',
    startsAt: new Date('2027-03-20T10:00:00.000Z'),
    price: 1499,
    seatsAvailable: 250,
  };

  beforeEach(() => {
    mockEventRepo.findById.mockResolvedValue(existingEvent);
    mockEventRepo.findByCode.mockResolvedValue(null);
    mockEventRepo.update.mockResolvedValue({
      ...existingEvent,
      name: 'Updated Tech Conference',
    });
  });

  it('should update an event successfully', async () => {
    const updateData = {
      name: 'Updated Tech Conference',
    };

    const result = await eventService.update(eventId, updateData);

    expect(mockEventRepo.findById).toHaveBeenCalledWith(eventId);
    expect(mockEventRepo.update).toHaveBeenCalledWith(eventId, updateData);
    expect(result.name).toBe('Updated Tech Conference');
  });

  it('should reject updating an event with a past start date', async () => {
    const updateData = {
      startsAt: new Date('2020-01-01T10:00:00.000Z'),
    };

    await expect(eventService.update(eventId, updateData)).rejects.toThrow();

    expect(mockEventRepo.update).not.toHaveBeenCalled();
  });

  it('should normalize event code to uppercase and trim whitespace', async () => {
    const updateData = {
      code: '  tech-2028-001  ',
    };

    await eventService.update(eventId, updateData);

    expect(mockEventRepo.findByCode).toHaveBeenCalledWith('TECH-2028-001');

    expect(mockEventRepo.update).toHaveBeenCalledWith(eventId, {
      code: 'TECH-2028-001',
    });
  });

  it('should throw ConflictException if the new event code already exists', async () => {
    mockEventRepo.findByCode.mockResolvedValue({
      id: 'another-event',
      code: 'TECH-2028-001',
    });

    const updateData = {
      code: 'TECH-2028-001',
    };

    await expect(eventService.update(eventId, updateData)).rejects.toThrow(ConflictException);

    expect(mockEventRepo.update).not.toHaveBeenCalled();
  });

  it('should not check for duplicate code when the code is unchanged', async () => {
    const updateData = {
      code: existingEvent.code,
    };

    await eventService.update(eventId, updateData);

    expect(mockEventRepo.findByCode).not.toHaveBeenCalled();
    expect(mockEventRepo.update).toHaveBeenCalledWith(eventId, updateData);
  });

  it('should reject updating an event that does not exist', async () => {
    mockEventRepo.findById.mockResolvedValue(null);

    await expect(eventService.update(eventId, { name: 'Updated Event' })).rejects.toThrow(
      NotFoundException,
    );

    expect(mockEventRepo.update).not.toHaveBeenCalled();
  });

  it('should propagate repository update errors', async () => {
    mockEventRepo.update.mockRejectedValue(new Error('Database update failed'));

    await expect(eventService.update(eventId, { name: 'Updated Event' })).rejects.toThrow(
      'Database update failed',
    );
  });
});

describe('delete()', () => {
  const eventId = 'event-123';

  const existingEvent = {
    id: eventId,
    code: 'TECH-2027-001',
    name: 'Tech Conference 2027',
    venue: 'Ahmedabad Convention Centre',
    category: 'CONFERENCE',
    startsAt: new Date('2027-03-20T10:00:00.000Z'),
    price: 1499,
    seatsAvailable: 250,
  };

  beforeEach(() => {
    mockEventRepo.findById.mockResolvedValue(existingEvent);
    mockEventRepo.delete.mockResolvedValue(existingEvent);
  });

  it('should delete an existing event successfully', async () => {
    const result = await eventService.delete(eventId);

    expect(mockEventRepo.findById).toHaveBeenCalledWith(eventId);
    expect(mockEventRepo.delete).toHaveBeenCalledWith(eventId);
    expect(result).toEqual(existingEvent);
  });

  it('should throw NotFoundException when event does not exist', async () => {
    mockEventRepo.findById.mockResolvedValue(null);

    await expect(eventService.delete(eventId)).rejects.toThrow(NotFoundException);

    expect(mockEventRepo.delete).not.toHaveBeenCalled();
  });

  it('should propagate repository delete errors', async () => {
    mockEventRepo.delete.mockRejectedValue(new Error('Database delete failed'));

    await expect(eventService.delete(eventId)).rejects.toThrow('Database delete failed');
  });

  it('should propagate errors from event lookup', async () => {
    mockEventRepo.findById.mockRejectedValue(new Error('Database lookup failed'));

    await expect(eventService.delete(eventId)).rejects.toThrow('Database lookup failed');

    expect(mockEventRepo.delete).not.toHaveBeenCalled();
  });
});

describe('addSeats()', () => {
  const eventId = 'event-123';
  const seats = 50;

  const updatedEvent = {
    id: eventId,
    code: 'TECH-2027-001',
    name: 'Tech Conference 2027',
    venue: 'Ahmedabad Convention Centre',
    category: 'CONFERENCE',
    startsAt: new Date('2027-03-20T10:00:00.000Z'),
    price: 1499,
    seatsAvailable: 300,
  };

  it('should add seats to an existing event successfully', async () => {
    mockEventRepo.addSeats.mockResolvedValue(updatedEvent);

    const result = await eventService.addSeats(eventId, seats);

    expect(mockEventRepo.addSeats).toHaveBeenCalledWith(eventId, seats);
    expect(result).toEqual(updatedEvent);
  });

  it('should throw NotFoundException when event does not exist', async () => {
    mockEventRepo.addSeats.mockResolvedValue(null);

    await expect(eventService.addSeats(eventId, seats)).rejects.toThrow(NotFoundException);
  });

  it('should propagate repository errors', async () => {
    mockEventRepo.addSeats.mockRejectedValue(new Error('Database update failed'));

    await expect(eventService.addSeats(eventId, seats)).rejects.toThrow('Database update failed');
  });
});
