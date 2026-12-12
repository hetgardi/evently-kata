/**
 * modules/booking/routes/booking.routes.ts
 *
 * Registers authenticated booking endpoints.
 */

import { Router } from 'express';
import { Routes } from '../../../common/interfaces/routes.interface';
import { authMiddleware } from '../../../middlewares/auth.middleware';
import { validate } from '../../../middlewares/validation.middleware';
import { BookingController } from '../controller/booking.controller';
import { bookingIdSchema } from '../validation/booking.validation';

export class BookingRoutes implements Routes {
  path = '/bookings';
  router = Router();
  controller = new BookingController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.use(authMiddleware);

    this.router.get('/me', this.controller.findMyBookings);

    this.router.post('/:id/cancel', validate(bookingIdSchema, 'params'), this.controller.cancel);
  }
}
