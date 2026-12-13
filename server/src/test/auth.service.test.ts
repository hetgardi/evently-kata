import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { AuthService } from '../modules/auth/services/auth.service';
import { UserRepository } from '../modules/auth/repository/auth.repository';
import { env } from '../config';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../modules/auth/validation/auth.validation';
import {
  ConflictException,
  UnauthorizedException,
} from '../common/helpers/response/http-exception';

const mockUser = {
  id: 'user-123',
  name: 'Test User',
  email: 'test@example.com',
  passwordHash: '$2a$12$mockedPasswordHash',
  role: 'USER',
  refreshTokenHash: null as string | null,
  refreshTokenExpiresAt: null as Date | null,
  createdAt: new Date('2026-12-01T10:00:00.000Z'),
};

const validRegisterInput = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'Password123!',
};

const validLoginInput = {
  email: 'test@example.com',
  password: 'Password123!',
};

const createRefreshToken = (tokenUse: 'access' | 'refresh' = 'refresh') =>
  jwt.sign(
    {
      sub: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
      tokenUse,
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: '1h' },
  );

// --------------------------------------------------
// Auth service test suite
// --------------------------------------------------

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ================================================
  // REGISTRATION
  // ================================================

  describe('register()', () => {
    it('should register a new user successfully', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(null);

      vi.spyOn(UserRepository.prototype, 'create').mockResolvedValue(mockUser as any);

      vi.spyOn(UserRepository.prototype, 'updateRefreshToken').mockResolvedValue(mockUser as any);

      const result = await authService.register(validRegisterInput);

      expect(result.user).toEqual({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
        createdAt: mockUser.createdAt,
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should hash the password before storing the user', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(null);

      const createSpy = vi
        .spyOn(UserRepository.prototype, 'create')
        .mockResolvedValue(mockUser as any);

      vi.spyOn(UserRepository.prototype, 'updateRefreshToken').mockResolvedValue(mockUser as any);

      await authService.register(validRegisterInput);

      const savedPasswordHash = createSpy.mock.calls[0][0].passwordHash;

      expect(savedPasswordHash).not.toBe(validRegisterInput.password);
      expect(savedPasswordHash).toBeDefined();

      expect(await bcrypt.compare(validRegisterInput.password, savedPasswordHash)).toBe(true);
    });

    it('should reject registration when email already exists', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(mockUser as any);

      const createSpy = vi.spyOn(UserRepository.prototype, 'create');

      await expect(authService.register(validRegisterInput)).rejects.toThrow(ConflictException);

      expect(createSpy).not.toHaveBeenCalled();
    });

    it('should save the refresh token after successful registration', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(null);

      vi.spyOn(UserRepository.prototype, 'create').mockResolvedValue(mockUser as any);

      const updateSpy = vi
        .spyOn(UserRepository.prototype, 'updateRefreshToken')
        .mockResolvedValue(mockUser as any);

      const result = await authService.register(validRegisterInput);

      expect(updateSpy).toHaveBeenCalledWith(mockUser.id, result.refreshToken, expect.any(Date));
    });
  });

  // ================================================
  // LOGIN
  // ================================================

  describe('login()', () => {
    it('should authenticate a user with valid credentials', async () => {
      const passwordHash = await bcrypt.hash(validLoginInput.password, 4);

      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue({
        ...mockUser,
        passwordHash,
      } as any);

      vi.spyOn(UserRepository.prototype, 'updateRefreshToken').mockResolvedValue(mockUser as any);

      const result = await authService.login(validLoginInput);

      expect(result.user.email).toBe(validLoginInput.email);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();

      const accessPayload = jwt.verify(result.accessToken, env.JWT_SECRET) as jwt.JwtPayload;

      expect(accessPayload.tokenUse).toBe('access');
      expect(accessPayload.sub).toBe(mockUser.id);
    });

    it('should reject login when the email does not exist', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(null);

      const compareSpy = vi.spyOn(bcrypt, 'compare');

      await expect(authService.login(validLoginInput)).rejects.toThrow(UnauthorizedException);

      expect(compareSpy).not.toHaveBeenCalled();
    });

    it('should reject login when the password is incorrect', async () => {
      vi.spyOn(UserRepository.prototype, 'findByEmail').mockResolvedValue(mockUser as any);

      await expect(
        authService.login({
          ...validLoginInput,
          password: 'WrongPassword123!',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  // ================================================
  // REFRESH TOKEN
  // ================================================

  describe('refreshToken()', () => {
    it('should generate new tokens using a valid refresh token', async () => {
      const refreshToken = createRefreshToken();

      vi.spyOn(UserRepository.prototype, 'findById').mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: new Date(Date.now() + 3600000),
      } as any);

      const updateSpy = vi
        .spyOn(UserRepository.prototype, 'updateRefreshToken')
        .mockResolvedValue(mockUser as any);

      const result = await authService.refreshToken(refreshToken);

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.refreshToken).not.toBe(refreshToken);

      expect(updateSpy).toHaveBeenCalledWith(mockUser.id, result.refreshToken, expect.any(Date));
    });

    it('should reject an invalid refresh token', async () => {
      await expect(authService.refreshToken('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      );

      const findSpy = vi.spyOn(UserRepository.prototype, 'findById');

      expect(findSpy).not.toHaveBeenCalled();
    });

    it('should reject an access token used as a refresh token', async () => {
      const accessToken = createRefreshToken('access');

      await expect(authService.refreshToken(accessToken)).rejects.toThrow(UnauthorizedException);
    });

    it('should reject when the user does not exist', async () => {
      const refreshToken = createRefreshToken();

      vi.spyOn(UserRepository.prototype, 'findById').mockResolvedValue(null);

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(UnauthorizedException);
    });

    it('should reject when the user has no active refresh session', async () => {
      const refreshToken = createRefreshToken();

      vi.spyOn(UserRepository.prototype, 'findById').mockResolvedValue({
        ...mockUser,
        refreshTokenHash: null,
      } as any);

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(UnauthorizedException);
    });

    it('should reject a revoked or mismatched refresh token', async () => {
      const refreshToken = createRefreshToken();

      vi.spyOn(UserRepository.prototype, 'findById').mockResolvedValue({
        ...mockUser,
        refreshTokenHash: 'another-refresh-token',
        refreshTokenExpiresAt: new Date(Date.now() + 3600000),
      } as any);

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an expired refresh session', async () => {
      const refreshToken = createRefreshToken();

      vi.spyOn(UserRepository.prototype, 'findById').mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: new Date(Date.now() - 1000),
      } as any);

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ================================================
  // LOGOUT
  // ================================================

  describe('logout()', () => {
    it('should clear the stored refresh token', async () => {
      const clearSpy = vi
        .spyOn(UserRepository.prototype, 'clearRefreshToken')
        .mockResolvedValue(mockUser as any);

      await authService.logout(mockUser.id);

      expect(clearSpy).toHaveBeenCalledTimes(1);
      expect(clearSpy).toHaveBeenCalledWith(mockUser.id);
    });
  });
});

// --------------------------------------------------
// AUTH INPUT VALIDATION
// --------------------------------------------------

describe('Auth Validation', () => {
  describe('registerSchema', () => {
    it('should accept valid registration data', () => {
      expect(registerSchema.safeParse(validRegisterInput).success).toBe(true);
    });

    it('should reject an invalid email address', () => {
      expect(
        registerSchema.safeParse({
          ...validRegisterInput,
          email: 'invalid-email',
        }).success,
      ).toBe(false);
    });

    it('should reject a missing name', () => {
      const { name, ...input } = validRegisterInput;

      expect(registerSchema.safeParse(input).success).toBe(false);
    });

    it('should reject a name shorter than two characters', () => {
      expect(
        registerSchema.safeParse({
          ...validRegisterInput,
          name: 'A',
        }).success,
      ).toBe(false);
    });

    it('should reject a password shorter than eight characters', () => {
      expect(
        registerSchema.safeParse({
          ...validRegisterInput,
          password: '1234567',
        }).success,
      ).toBe(false);
    });

    it('should reject a password exceeding 72 characters', () => {
      expect(
        registerSchema.safeParse({
          ...validRegisterInput,
          password: 'A'.repeat(73),
        }).success,
      ).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should accept valid login data', () => {
      expect(loginSchema.safeParse(validLoginInput).success).toBe(true);
    });

    it('should reject an empty password', () => {
      expect(
        loginSchema.safeParse({
          ...validLoginInput,
          password: '',
        }).success,
      ).toBe(false);
    });
  });

  describe('refreshTokenSchema', () => {
    it('should reject a missing refresh token', () => {
      expect(refreshTokenSchema.safeParse({}).success).toBe(false);
    });
  });
});
