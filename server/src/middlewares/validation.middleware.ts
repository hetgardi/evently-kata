/**
 * middlewares/validation.middleware.ts — Joi Request Validation
 *
 * Validates request data (body, query, or params) against a Joi schema.
 * Strips unknown fields by default to prevent unexpected data from reaching controllers.
 *
 * Usage in routes:
 *   import Joi from 'joi';
 *
 *   const createUserSchema = Joi.object({ name: Joi.string().required(), ... });
 *   this.router.post('/users', validate(createUserSchema, 'body'), this.controller.create);
 */

import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';

import { BadRequestException } from '../common/helpers/response/http-exception';

type ValidationSource = 'body' | 'query' | 'params';

export function validate(schema: ZodType, source: ValidationSource = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const messages = result.error.issues.map((issue) => {
        const field = issue.path.join('.');

        return `${field || source}: ${issue.message}`;
      });

      next(new BadRequestException(messages.join(', ')));
      return;
    }

    Object.defineProperty(req, source, {
      value: result.data,
      writable: true,
      configurable: true,
    });

    next();
  };
}
