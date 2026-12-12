/**
 * modules/event/controller/event.controller.ts — Event Controller
 *
 * Handles event HTTP requests and returns standardized API responses.
 * Business logic is handled by EventService.
 */

import { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { HttpStatus } from '../../../common/constants/http.constants';
import { ResponseMessages } from '../../../common/constants/messages.constants';
import { EventService } from '../services/event.service';
import { SearchEventsInput } from '../types/event.types';

export class EventController {
  private eventService = new EventService();

  // POST /events
  create = catchAsync(async (req: Request, res: Response) => {
    const event = await this.eventService.create(req.body);

    generalResponse({
      req,
      res,
      data: event,
      message: ResponseMessages.CREATED,
      statusCode: HttpStatus.CREATED,
    });
  });

  // GET /events
  findAll = catchAsync(async (req: Request, res: Response) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    const events = await this.eventService.findAll(page, limit);

    generalResponse({
      req,
      res,
      data: events,
      message: ResponseMessages.SUCCESS,
    });
  });

  // GET /events/search
  search = catchAsync(async (req: Request, res: Response) => {
    const filters = req.query as unknown as SearchEventsInput;

    const events = await this.eventService.search(filters);

    generalResponse({
      req,
      res,
      data: events,
      message: ResponseMessages.SUCCESS,
    });
  });

  // GET /events/:id
  findById = catchAsync(async (req: Request, res: Response) => {
    const event = await this.eventService.findById(String(req.params.id));

    generalResponse({
      req,
      res,
      data: event,
      message: ResponseMessages.SUCCESS,
    });
  });

  // PUT /events/:id
  update = catchAsync(async (req: Request, res: Response) => {
    const event = await this.eventService.update(String(req.params.id), req.body);

    generalResponse({
      req,
      res,
      data: event,
      message: ResponseMessages.UPDATED,
    });
  });

  // DELETE /events/:id
  delete = catchAsync(async (req: Request, res: Response) => {
    await this.eventService.delete(String(req.params.id));

    generalResponse({
      req,
      res,
      message: ResponseMessages.DELETED,
    });
  });

  // POST /events/:id/add-seats
  addSeats = catchAsync(async (req: Request, res: Response) => {
    const event = await this.eventService.addSeats(String(req.params.id), req.body.seats);

    generalResponse({
      req,
      res,
      data: event,
      message: 'Event seats added successfully',
    });
  });
}
