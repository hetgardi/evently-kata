/**
 * modules/auth/services/auth.service.ts — Auth Service
 *
 * Business logic for authentication: password hashing, JWT generation,
 * token verification.
 *
 * Typical responsibilities:
 *   - Hash passwords with bcrypt before storing
 *   - Generate access + refresh JWT tokens
 *   - Verify credentials during login
 *   - Handle refresh token rotation
 *   - Validate tokens during protected route access
 *   - Trigger password reset emails
 *
 * Dependencies:
 *   - bcryptjs for password hashing
 *   - jsonwebtoken for JWT operations
 *   - UserRepository for user data access
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../../config';
import { UserRepository } from '../../auth/repository/auth.repository';
import {
  UnauthorizedException,
  ConflictException,
} from '../../../common/helpers/response/http-exception';
import { RegisterInput, LoginInput } from '../validation/auth.validation';
import { AuthTokenPayload, AuthTokens } from '../types/auth.types';

export class AuthService {
  private userRepo = new UserRepository();

  private generateTokens(user: { id: string; email: string; role: string }): AuthTokens {
    const accessPayload: AuthTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenUse: 'access',
    };

    const refreshPayload: AuthTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenUse: 'refresh',
    };

    const accessToken = jwt.sign(accessPayload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });

    const refreshToken = jwt.sign(refreshPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });

    return { accessToken, refreshToken };
  }

  private getRefreshTokenExpiry(refreshToken: string): Date {
    const decoded = jwt.decode(refreshToken) as jwt.JwtPayload;

    if (!decoded.exp) {
      throw new Error('Refresh token expiration is missing');
    }

    return new Date(decoded.exp * 1000);
  }

  private async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await this.userRepo.updateRefreshToken(
      userId,
      refreshToken,
      this.getRefreshTokenExpiry(refreshToken),
    );
  }

  private toPublicUser(user: any) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async register(data: RegisterInput) {
    const existingUser = await this.userRepo.findByEmail(data.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await this.userRepo.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.toPublicUser(user),
      ...tokens,
    };
  }

  async login(data: LoginInput) {
    const user = await this.userRepo.findByEmail(data.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this.toPublicUser(user),
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    let payload: AuthTokenPayload;

    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.tokenUse !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepo.findById(payload.sub);

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh session not found');
    }

    if (!refreshToken || refreshToken !== user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    if (!user.refreshTokenExpiresAt || user.refreshTokenExpiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await this.userRepo.clearRefreshToken(userId);
  }
}
