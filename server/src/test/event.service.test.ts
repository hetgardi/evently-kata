import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EventService } from '../modules/event/services/event.service';
import { EventRepository } from '../modules/event/repository/event.repository';

import {
  createEventSchema,
  updateEventSchema,
  searchEventsSchema,
  addSeatsSchema,
  eventIdSchema,
  eventListSchema,
} from '../modules/event/validation/event.validation';

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '../common/helpers/response/http-exception';

const futureDate = () => new Date(Date.now() + 86400000);

const pastDate = () => new Date(Date.now() - 86400000);

const validCreateEvent = {
  code: 'evt-2027-001',
  name: 'Tech Conference 2027',
  venue: 'Ahmedabad Convention Centre',
  category: 'CONFERENCE' as const,
  startsAt: futureDate(),
  price: 1499,
  seatsAvailable: 250,
};

const mockEvent = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  code: 'EVT-2027-001',
  name: 'Tech Conference 2027',
  venue: 'Ahmedabad Convention Centre',
  category: 'CONFERENCE',
  startsAt: futureDate(),
  price: '1499.00',
  seatsAvailable: 250,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// ==================================================
// EVENT SERVICE TESTS
// ==================================================

describe('EventService', () => {
  let eventService: EventService;

  beforeEach(() => {
    eventService = new EventService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ------------------------------------------------
  // CREATE EVENT
  // ------------------------------------------------

  describe('create()', () => {
    it('should create a new event successfully', async () => {
      vi.spyOn(EventRepository.prototype, 'findByCode').mockResolvedValue(null);

      const createSpy = vi
        .spyOn(EventRepository.prototype, 'create')
        .mockResolvedValue(mockEvent as any);

      const result = await eventService.create(validCreateEvent);

      expect(result).toEqual(mockEvent);
      expect(createSpy).toHaveBeenCalledTimes(1);
    });

    it('should normalize event code to uppercase and trim whitespace', async () => {
      vi.spyOn(EventRepository.prototype, 'findByCode').mockResolvedValue(null);

      const createSpy = vi
        .spyOn(EventRepository.prototype, 'create')
        .mockResolvedValue(mockEvent as any);

      await eventService.create({
        ...validCreateEvent,
        code: '  evt-2027-001  ',
      });

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'EVT-2027-001',
        }),
      );
    });

    it('should reject an event with an already existing code', async () => {
      vi.spyOn(EventRepository.prototype, 'findByCode').mockResolvedValue(mockEvent as any);

      const createSpy = vi.spyOn(EventRepository.prototype, 'create');

      await expect(eventService.create(validCreateEvent)).rejects.toThrow(ConflictException);

      expect(createSpy).not.toHaveBeenCalled();
    });

    it('should reject an event whose start date is in the past', async () => {
      const findSpy = vi.spyOn(EventRepository.prototype, 'findByCode');

      await expect(
        eventService.create({
          ...validCreateEvent,
          startsAt: pastDate(),
        }),
      ).rejects.toThrow(BadRequestException);

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should reject an invalid event start date', async () => {
      await expect(
        eventService.create({
          ...validCreateEvent,
          startsAt: 'invalid-date' as any,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ------------------------------------------------
  // FIND ALL UPCOMING EVENTS
  // ------------------------------------------------

  describe('findAll()', () => {
    it('should return upcoming events with pagination', async () => {
      const events = [mockEvent];

      const findSpy = vi
        .spyOn(EventRepository.prototype, 'findUpcoming')
        .mockResolvedValue(events as any);

      const result = await eventService.findAll(1, 10);

      expect(result).toEqual(events);
      expect(findSpy).toHaveBeenCalledWith(1, 10);
    });
  });

  // ------------------------------------------------
  // FIND EVENT BY ID
  // ------------------------------------------------

  describe('findById()', () => {
    it('should return an event when it exists', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const result = await eventService.findById(mockEvent.id);

      expect(result).toEqual(mockEvent);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(null);

      await expect(eventService.findById(mockEvent.id)).rejects.toThrow(NotFoundException);
    });
  });

  // ------------------------------------------------
  // SEARCH EVENTS
  // ------------------------------------------------

  describe('search()', () => {
    it('should return events matching the supplied filters', async () => {
      const filters = {
        name: 'Tech',
        venue: 'Ahmedabad',
        category: 'CONFERENCE' as const,
        page: 1,
        limit: 10,
      };

      const events = [mockEvent];

      const searchSpy = vi
        .spyOn(EventRepository.prototype, 'search')
        .mockResolvedValue(events as any);

      const result = await eventService.search(filters);

      expect(result).toEqual(events);
      expect(searchSpy).toHaveBeenCalledWith(filters);
    });
  });

  // ------------------------------------------------
  // UPDATE EVENT
  // ------------------------------------------------

  describe('update()', () => {
    it('should update an existing event successfully', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const updateSpy = vi.spyOn(EventRepository.prototype, 'update').mockResolvedValue({
        ...mockEvent,
        name: 'Updated Tech Conference',
      } as any);

      const result = await eventService.update(mockEvent.id, {
        name: 'Updated Tech Conference',
      });

      expect(result.name).toBe('Updated Tech Conference');

      expect(updateSpy).toHaveBeenCalledWith(mockEvent.id, { name: 'Updated Tech Conference' });
    });

    it('should normalize event code when updating', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const updateSpy = vi
        .spyOn(EventRepository.prototype, 'update')
        .mockResolvedValue(mockEvent as any);

      await eventService.update(mockEvent.id, {
        code: '  new-event-2027 ',
      });

      expect(updateSpy).toHaveBeenCalledWith(mockEvent.id, { code: 'NEW-EVENT-2027' });
    });

    it('should reject an update with a duplicate event code', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      vi.spyOn(EventRepository.prototype, 'findByCode').mockResolvedValue({
        ...mockEvent,
        id: 'another-event-id',
        code: 'ANOTHER-CODE',
      } as any);

      const updateSpy = vi.spyOn(EventRepository.prototype, 'update');

      await expect(
        eventService.update(mockEvent.id, {
          code: 'ANOTHER-CODE',
        }),
      ).rejects.toThrow(ConflictException);

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should allow updating an event without changing its existing code', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const findCodeSpy = vi.spyOn(EventRepository.prototype, 'findByCode');

      const updateSpy = vi
        .spyOn(EventRepository.prototype, 'update')
        .mockResolvedValue(mockEvent as any);

      await eventService.update(mockEvent.id, {
        code: mockEvent.code,
        name: 'Updated Conference',
      });

      expect(findCodeSpy).not.toHaveBeenCalled();

      expect(updateSpy).toHaveBeenCalledWith(mockEvent.id, {
        code: mockEvent.code,
        name: 'Updated Conference',
      });
    });

    it('should reject updating an event with a past start date', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const updateSpy = vi.spyOn(EventRepository.prototype, 'update');

      await expect(
        eventService.update(mockEvent.id, {
          startsAt: pastDate(),
        }),
      ).rejects.toThrow(BadRequestException);

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  // ------------------------------------------------
  // DELETE EVENT
  // ------------------------------------------------

  describe('delete()', () => {
    it('should soft-delete an existing event', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(mockEvent as any);

      const deleteSpy = vi
        .spyOn(EventRepository.prototype, 'softDelete')
        .mockResolvedValue(undefined as any);

      await eventService.delete(mockEvent.id);

      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(deleteSpy).toHaveBeenCalledWith(mockEvent.id);
    });

    it('should reject deleting a nonexistent event', async () => {
      vi.spyOn(EventRepository.prototype, 'findById').mockResolvedValue(null);

      const deleteSpy = vi.spyOn(EventRepository.prototype, 'softDelete');

      await expect(eventService.delete(mockEvent.id)).rejects.toThrow(NotFoundException);

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  // ------------------------------------------------
  // ADD SEATS
  // ------------------------------------------------

  describe('addSeats()', () => {
    it('should successfully add seats to an existing event', async () => {
      const updatedEvent = {
        ...mockEvent,
        seatsAvailable: 300,
      };

      const addSeatsSpy = vi
        .spyOn(EventRepository.prototype, 'addSeats')
        .mockResolvedValue(updatedEvent as any);

      const result = await eventService.addSeats(mockEvent.id, 50);

      expect(result.seatsAvailable).toBe(300);

      expect(addSeatsSpy).toHaveBeenCalledWith(mockEvent.id, 50);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      vi.spyOn(EventRepository.prototype, 'addSeats').mockResolvedValue(null);

      await expect(eventService.addSeats(mockEvent.id, 50)).rejects.toThrow(NotFoundException);
    });
  });
});

// ==================================================
// EVENT VALIDATION TESTS
// ==================================================

describe('Event Validation', () => {
  // ------------------------------------------------
  // CREATE EVENT SCHEMA
  // ------------------------------------------------

  describe('createEventSchema', () => {
    it('should accept valid event data', () => {
      expect(createEventSchema.safeParse(validCreateEvent).success).toBe(true);
    });

    it('should transform event code to uppercase', () => {
      const result = createEventSchema.safeParse(validCreateEvent);

      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.code).toBe('EVT-2027-001');
      }
    });

    it('should reject an invalid event category', () => {
      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          category: 'FESTIVAL',
        }).success,
      ).toBe(false);
    });

    it('should reject zero or negative ticket prices', () => {
      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          price: 0,
        }).success,
      ).toBe(false);

      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          price: -100,
        }).success,
      ).toBe(false);
    });

    it('should reject negative available seats', () => {
      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          seatsAvailable: -1,
        }).success,
      ).toBe(false);
    });

    it('should reject fractional seat counts', () => {
      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          seatsAvailable: 10.5,
        }).success,
      ).toBe(false);
    });

    it('should reject an invalid start date', () => {
      expect(
        createEventSchema.safeParse({
          ...validCreateEvent,
          startsAt: 'not-a-date',
        }).success,
      ).toBe(false);
    });
  });

  // ------------------------------------------------
  // UPDATE EVENT SCHEMA
  // ------------------------------------------------

  describe('updateEventSchema', () => {
    it('should accept a partial event update', () => {
      expect(
        updateEventSchema.safeParse({
          name: 'Updated Event Name',
        }).success,
      ).toBe(true);
    });

    it('should reject an empty update object', () => {
      expect(updateEventSchema.safeParse({}).success).toBe(false);
    });
  });

  // ------------------------------------------------
  // SEARCH EVENTS SCHEMA
  // ------------------------------------------------

  describe('searchEventsSchema', () => {
    it('should accept valid search filters', () => {
      expect(
        searchEventsSchema.safeParse({
          name: 'Tech',
          venue: 'Ahmedabad',
          category: 'CONFERENCE',
          priceMin: 100,
          priceMax: 2000,
          page: 1,
          limit: 10,
        }).success,
      ).toBe(true);
    });

    it('should apply default pagination values', () => {
      const result = searchEventsSchema.safeParse({});

      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });

    it('should reject an invalid date range', () => {
      expect(
        searchEventsSchema.safeParse({
          dateFrom: '2027-12-31',
          dateTo: '2027-01-01',
        }).success,
      ).toBe(false);
    });

    it('should reject a minimum price greater than maximum price', () => {
      expect(
        searchEventsSchema.safeParse({
          priceMin: 2000,
          priceMax: 500,
        }).success,
      ).toBe(false);
    });

    it('should reject a page size greater than 100', () => {
      expect(
        searchEventsSchema.safeParse({
          page: 1,
          limit: 101,
        }).success,
      ).toBe(false);
    });
  });

  // ------------------------------------------------
  // ADD SEATS SCHEMA
  // ------------------------------------------------

  describe('addSeatsSchema', () => {
    it('should accept a positive whole number of seats', () => {
      expect(addSeatsSchema.safeParse({ seats: 50 }).success).toBe(true);
    });

    it('should reject zero or negative seats', () => {
      expect(addSeatsSchema.safeParse({ seats: 0 }).success).toBe(false);

      expect(addSeatsSchema.safeParse({ seats: -5 }).success).toBe(false);
    });

    it('should reject fractional seat additions', () => {
      expect(addSeatsSchema.safeParse({ seats: 5.5 }).success).toBe(false);
    });
  });

  // ------------------------------------------------
  // EVENT ID SCHEMA
  // ------------------------------------------------

  describe('eventIdSchema', () => {
    it('should accept a valid UUID', () => {
      expect(
        eventIdSchema.safeParse({
          id: mockEvent.id,
        }).success,
      ).toBe(true);
    });

    it('should reject an invalid UUID', () => {
      expect(
        eventIdSchema.safeParse({
          id: 'invalid-event-id',
        }).success,
      ).toBe(false);
    });
  });

  // ------------------------------------------------
  // EVENT LIST SCHEMA
  // ------------------------------------------------

  describe('eventListSchema', () => {
    it('should apply default pagination values', () => {
      const result = eventListSchema.safeParse({});

      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });

    it('should reject zero or negative pagination values', () => {
      expect(
        eventListSchema.safeParse({
          page: 0,
          limit: 10,
        }).success,
      ).toBe(false);
    });
  });
});
