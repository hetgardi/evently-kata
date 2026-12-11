/**
 * middlewares/auth.middleware.ts — JWT Authentication Middleware
 *
 * Verifies the Bearer token from the Authorization header.
 * On success, populates req.authUser with the decoded token payload.
 * On failure, throws UnauthorizedException.
 *
 * Usage in routes:
 *   this.router.get('/profile', authMiddleware, this.controller.getProfile);
 *
 * The decoded user object is available as req.authUser in controllers.
 * See src/types/express.d.ts for the type declaration merge.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config';
import { UnauthorizedException } from '../common/helpers/response/http-exception';
import { AuthTokenPayload } from '../modules/auth/types/auth.types';

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new UnauthorizedException('Authentication token required'));
    return;
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    next(new UnauthorizedException('Authentication token required'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;

    if (decoded.tokenUse !== 'access' || !decoded.sub || !decoded.email || !decoded.role) {
      throw new Error('Invalid access token payload');
    }

    req.authUser = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch {
    next(new UnauthorizedException('Invalid or expired access token'));
  }
}
