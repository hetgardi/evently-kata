/**
 * config/index.ts — Environment Configuration
 *
 * Central place for all environment variables.
 * Validates and exports a typed `env` object so the rest of the app
 * never touches process.env directly.
 *
 * When adding a new env var:
 *   1. Add it to .env.example with a comment
 *   2. Add it here with a type and default value
 *   3. Update the README
 */

import dotenv from 'dotenv';

dotenv.config();

export const env = {
  // Runtime
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  SITE_URL: process.env.SITE_URL || 'http://localhost:3000',
  LOG_LEVEL: process.env.LOG_LEVEL || 'debug',

  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'change-me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // Helpers
  get isDev(): boolean {
    return this.NODE_ENV === 'development';
  },
  get isProd(): boolean {
    return this.NODE_ENV === 'production';
  },
  get isTest(): boolean {
    return this.NODE_ENV === 'test';
  },
};
