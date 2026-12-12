/**
 * modules/event/routes/event.routes.ts — Event Routes
 *
 * Registers event endpoints with authentication, admin authorization,
 * and request validation.
 */

import { Router } from 'express';
import { Routes } from '../../../common/interfaces/routes.interface';
import { authMiddleware } from '../../../middlewares/auth.middleware';
import { checkRole } from '../../../middlewares/check-role.middleware';
import { validate } from '../../../middlewares/validation.middleware';
import { eventListSchema } from '../validation/event.validation';
import { EventController } from '../controller/event.controller';
import { BookingController } from '../../booking/controller/booking.controller';
import { createBookingSchema } from '../../booking/validation/booking.validation';

import {
  createEventSchema,
  updateEventSchema,
  searchEventsSchema,
  addSeatsSchema,
  eventIdSchema,
} from '../validation/event.validation';

export class EventRoutes implements Routes {
  path = '/events';
  router = Router();
  controller = new EventController();
  bookingController = new BookingController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // All event routes require authentication.
    this.router.use(authMiddleware);

    this.router.post(
      '/:id/book',
      validate(eventIdSchema, 'params'),
      validate(createBookingSchema),
      this.bookingController.book,
    );

    // Event listing and search.
    this.router.get('/search', validate(searchEventsSchema, 'query'), this.controller.search);

    this.router.get('/', validate(eventListSchema, 'query'), this.controller.findAll);

    this.router.get('/:id', validate(eventIdSchema, 'params'), this.controller.findById);

    // Admin-only event management.
    this.router.post(
      '/',
      checkRole(['ADMIN']),
      validate(createEventSchema),
      this.controller.create,
    );

    this.router.put(
      '/:id',
      checkRole(['ADMIN']),
      validate(eventIdSchema, 'params'),
      validate(updateEventSchema),
      this.controller.update,
    );

    this.router.delete(
      '/:id',
      checkRole(['ADMIN']),
      validate(eventIdSchema, 'params'),
      this.controller.delete,
    );

    this.router.post(
      '/:id/add-seats',
      checkRole(['ADMIN']),
      validate(eventIdSchema, 'params'),
      validate(addSeatsSchema),
      this.controller.addSeats,
    );
  }
}
