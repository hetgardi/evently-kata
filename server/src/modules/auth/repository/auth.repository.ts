/**
 * modules/auth/repository/user.repository.ts — User Repository
 *
 * Data access layer. Extends BaseRepository for common CRUD operations.
 * Add module-specific queries here (e.g., findByEmail, searchUsers).
 *
 * The repository is the ONLY layer that talks to the ORM/database directly.
 * Services should never import models — they go through the repository.
 *
 * Depending on your ORM choice:
 *   - Prisma: use prisma.user.findMany(), etc.
 */


/**
 * modules/user/repository/user.repository.ts
 */

import { db } from '../../../database';

const authUserFields = [
  'id',
  'name',
  'email',
  'passwordHash',
  'role',
  'refreshTokenHash',
  'refreshTokenExpiresAt',
  'createdAt',
] as const;

export class UserRepository {
  // Find user by unique email
  async findByEmail(email: string) {
    return db.orm.public.User
      .whereUnique({ email })
      .select(...authUserFields)
      .first();
  }

  // Find user by UUID
  async findById(id: string) {
    return db.orm.public.User
      .whereUnique({ id })
      .select(...authUserFields)
      .first();
  }

  // Create new user
  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }) {
    return db.orm.public.User
      .select(...authUserFields)
      .create(data);
  }

  // Save hashed refresh token
  async updateRefreshToken(
    id: string,
    refreshTokenHash: string,
    refreshTokenExpiresAt: Date,
  ) {
    return db.orm.public.User
      .whereUnique({ id })
      .select(...authUserFields)
      .update({
        refreshTokenHash,
        refreshTokenExpiresAt,
      });
  }

  // Revoke refresh token
  async clearRefreshToken(id: string) {
    return db.orm.public.User
      .whereUnique({ id })
      .select(...authUserFields)
      .update({
        refreshTokenHash: null,
        refreshTokenExpiresAt: null,
      });
  }
}
