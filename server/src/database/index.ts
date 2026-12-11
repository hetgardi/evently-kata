/**
 * database/index.ts — Database Connection Entry Point
 *
 * Centralizes database connection logic. Uncomment the appropriate
 * function based on which ORM/ODM you're using.
 *
 * Called from server.ts during bootstrap:
 *   import { connectDatabase } from './database';
 *   await connectDatabase();
 *
 */

import 'dotenv/config';

import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

import type { Contract } from './prisma/contract';
import contractJson from './prisma/contract.json' with { type: 'json' };

// Convert generated contract JSON into a typed contract.
const contract = contractFromJson<Contract>(contractJson);

// Create one shared database client.
export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});

// Explicitly establish the connection during application startup.
export const connectDatabase = async (): Promise<void> => {
  await db.connect();
  console.log('PostgreSQL connected successfully');
};

// Close the database connection during graceful shutdown.
export const disconnectDatabase = async (): Promise<void> => {
  await db.close();
};
