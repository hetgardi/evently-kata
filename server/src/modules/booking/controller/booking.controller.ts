/**
 * modules/booking/controller/booking.controller.ts
 *
 * Handles booking HTTP requests and standardized API responses.
 */

import { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { HttpStatus } from '../../../common/constants/http.constants';
import { ResponseMessages } from '../../../common/constants/messages.constants';
import { BookingService } from '../services/booking.service';

export class BookingController {
  private bookingService = new BookingService();

  book = catchAsync(async (req: Request, res: Response) => {
    const booking = await this.bookingService.create({
      userId: req.authUser!.id,
      eventId: String(req.params.id),
      tickets: req.body.tickets,
    });

    generalResponse({
      req,
      res,
      data: booking,
      message: 'Tickets booked successfully',
      statusCode: HttpStatus.CREATED,
    });
  });

  findMyBookings = catchAsync(async (req: Request, res: Response) => {
    const bookings = await this.bookingService.findMyBookings(req.authUser!.id);

    generalResponse({
      req,
      res,
      data: bookings,
      message: ResponseMessages.SUCCESS,
    });
  });

  cancel = catchAsync(async (req: Request, res: Response) => {
    const booking = await this.bookingService.cancel(String(req.params.id), req.authUser!.id);

    generalResponse({
      req,
      res,
      data: booking,
      message: 'Booking cancelled successfully',
    });
  });
}
