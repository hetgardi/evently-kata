/**
 * modules/event/services/event.service.ts — Event Service
 *
 * Handles event business logic and delegates database operations
 * to EventRepository.
 */

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '../../../common/helpers/response/http-exception';

import { EventRepository } from '../repository/event.repository';
import { CreateEventInput, SearchEventsInput, UpdateEventInput } from '../types/event.types';

export class EventService {
  private eventRepo = new EventRepository();

  private validateEventStartDate(startsAt: Date | string) {
    const startDate = new Date(startsAt);

    if (Number.isNaN(startDate.getTime())) {
      throw new BadRequestException('Invalid event start date');
    }

    if (startDate <= new Date()) {
      throw new BadRequestException('Event start date must be in the future');
    }
  }

  async create(data: CreateEventInput) {
    const code = data.code.trim().toUpperCase();

    this.validateEventStartDate(data.startsAt);

    const existingEvent = await this.eventRepo.findByCode(code);

    if (existingEvent) {
      throw new ConflictException('An event with this code already exists');
    }

    return this.eventRepo.create({
      ...data,
      code,
    });
  }

  async findAll(page: number, limit: number) {
    return this.eventRepo.findUpcoming(page, limit);
  }

  async findById(id: string) {
    const event = await this.eventRepo.findById(id);

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async search(filters: SearchEventsInput) {
    const events = await this.eventRepo.search(filters);

    return events;
  }

  async update(id: string, data: UpdateEventInput) {
    const event = await this.findById(id);

    if (data.startsAt !== undefined) {
      this.validateEventStartDate(data.startsAt);
    }

    if (data.code !== undefined) {
      const code = data.code.trim().toUpperCase();

      if (code !== event.code) {
        const existingEvent = await this.eventRepo.findByCode(code);

        if (existingEvent) {
          throw new ConflictException('An event with this code already exists');
        }
      }

      data = {
        ...data,
        code,
      };
    }

    return this.eventRepo.update(id, data);
  }

  async delete(id: string) {
    await this.findById(id);

    await this.eventRepo.softDelete(id);
  }

  async addSeats(id: string, seats: number) {
    const event = await this.eventRepo.addSeats(id, seats);

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }
}
