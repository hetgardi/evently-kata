/**
 * app.ts — Express App Factory
 *
 * Creates and configures the Express application.
 * Registers middleware, API routes and error handlers.
 */

import express, { Application } from 'express';
import cors from 'cors';
import { buildApiRouter } from './routes';
import { notFoundMiddleware, errorMiddleware } from './middlewares/error.middleware';

export function createApp(): Application {
  const app = express();

  app.use(
    cors({
      origin:
        process.env.NODE_ENV === 'production' ? process.env.SITE_URL : 'http://localhost:5173',
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/public', express.static('public'));

  app.use('/api/v1', buildApiRouter());

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
