/**
 * modules/auth/validation/auth.validation.ts — Auth Joi Schemas
 *
 * Validation schemas for authentication endpoints.
 *
 * Usage in routes:
 *   this.router.post('/register', validate(registerSchema, 'body'), this.controller.register);
 *   this.router.post('/login', validate(loginSchema, 'body'), this.controller.login);
 */

import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),

  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),

  password: z
    .string()
    .min(8, 'Password must contain at least 8 characters')
    .max(72, 'Password cannot exceed 72 bytes'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),

  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
