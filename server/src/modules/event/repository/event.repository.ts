/**
 * modules/event/repository/event.repository.ts — Event Repository
 *
 * Handles all database queries related to events.
 * Only this layer communicates directly with the database.
 */

import { or } from '@prisma/orm-postgres/orm-client';
import { db } from '../../../database';
import { CreateEventInput, SearchEventsInput, UpdateEventInput } from '../types/event.types';

const eventFields = [
  'id',
  'code',
  'name',
  'venue',
  'category',
  'startsAt',
  'price',
  'seatsAvailable',
  'createdAt',
  'updatedAt',
] as const;

export class EventRepository {
  async findById(id: string) {
    return db.orm.public.Event.whereUnique({ id })
      .where({ deletedAt: null })
      .select(...eventFields)
      .first();
  }

  async findByCode(code: string) {
    return db.orm.public.Event.whereUnique({ code })
      .select(...eventFields)
      .first();
  }

  async create(data: CreateEventInput) {
    return db.orm.public.Event.select(...eventFields).create({
      ...data,
      price: data.price.toFixed(2),
    });
  }

  async update(id: string, data: UpdateEventInput) {
    const { price, ...rest } = data;

    return db.orm.public.Event.whereUnique({ id })
      .where({ deletedAt: null })
      .select(...eventFields)
      .update({
        ...rest,
        ...(price !== undefined && {
          price: price.toFixed(2),
        }),
      });
  }

  async softDelete(id: string) {
    return db.orm.public.Event.whereUnique({ id }).where({ deletedAt: null }).update({
      deletedAt: new Date(),
    });
  }

  async findUpcoming(page: number, limit: number) {
    return db.orm.public.Event.where({ deletedAt: null })
      .where((event) => event.startsAt.gte(new Date()))
      .orderBy((event) => event.startsAt.asc())
      .limit(limit)
      .offset((page - 1) * limit)
      .select(...eventFields)
      .all();
  }

  async search(filters: SearchEventsInput) {
    const { q, name, venue, category, dateFrom, dateTo, priceMin, priceMax, page, limit } = filters;

    let query = db.orm.public.Event.where({ deletedAt: null });

    if (q) {
      const keyword = `%${q}%`;

      query = query.where((event) => or(event.name.ilike(keyword), event.venue.ilike(keyword)));
    }

    if (name) {
      query = query.where((event) => event.name.ilike(`%${name}%`));
    }

    if (venue) {
      query = query.where((event) => event.venue.ilike(`%${venue}%`));
    }

    if (category) {
      query = query.where({ category });
    }

    if (dateFrom) {
      query = query.where((event) => event.startsAt.gte(dateFrom));
    }

    if (dateTo) {
      query = query.where((event) => event.startsAt.lte(dateTo));
    }

    if (priceMin !== undefined) {
      query = query.where((event) => event.price.gte(priceMin.toFixed(2)));
    }

    if (priceMax !== undefined) {
      query = query.where((event) => event.price.lte(priceMax.toFixed(2)));
    }

    return query
      .orderBy((event) => event.startsAt.asc())
      .limit(limit)
      .offset((page - 1) * limit)
      .select(...eventFields)
      .all();
  }

  async addSeats(id: string, seats: number) {
    return db.transaction(async (tx) => {
      const event = await tx.orm.public.Event.whereUnique({ id })
        .where({ deletedAt: null })
        .forUpdate()
        .first();

      if (!event) {
        return null;
      }

      return tx.orm.public.Event.whereUnique({ id })
        .select(...eventFields)
        .update({
          seatsAvailable: event.seatsAvailable + seats,
        });
    });
  }
}
