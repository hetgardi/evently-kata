/**
 * routes/index.ts — API Router Composition
 *
 * This is where ALL route classes are instantiated and mounted.
 * Routes are NOT auto-discovered — every new module's route class
 * must be manually added to the `routes` array below.
 *
 * The composed router is mounted at /api/v1 in app.ts.
 */

import { Router } from 'express';
import { Routes } from '../common/interfaces/routes.interface';
// Import your route classes here:
import { EventRoutes } from '../modules/event/routes/event.routes';
import { AuthRoutes } from '../modules/auth/routes/auth.routes';
import { HealthRoutes } from '../modules/health/routes/health.routes';
import { BookingRoutes } from '../modules/booking/routes/booking.routes';

export function buildApiRouter(): Router {
  const router = Router();

  const routes: Routes[] = [
    new AuthRoutes(), 
    new HealthRoutes(), 
    new EventRoutes(),
    new BookingRoutes(),
  ];

  routes.forEach((route) => {
    router.use(route.path, route.router);
  });

  return router;
}
