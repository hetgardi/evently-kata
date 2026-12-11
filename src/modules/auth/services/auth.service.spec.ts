
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { AuthService } from './auth.service';
import { UserRepository } from '../../auth/repository/auth.repository';
import { env } from '../../../config';

import {
  ConflictException,
  UnauthorizedException,
} from '../../../common/helpers/response/http-exception';

type MockUserRepository = {
  findByEmail: jest.Mock;
  findById: jest.Mock;
  create: jest.Mock;
  updateRefreshToken: jest.Mock;
  clearRefreshToken: jest.Mock;
};

jest.mock('../../auth/repository/auth.repository', () => ({
  UserRepository: jest.fn().mockImplementation(() => ({
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    updateRefreshToken: jest.fn(),
    clearRefreshToken: jest.fn(),
  })),
}));

jest.mock('bcryptjs', () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

describe('AuthService - Unit Tests', () => {
  let authService: AuthService;
  let mockUserRepo: MockUserRepository;

  const mockUser = {
    id: 'user-123',
    name: 'Het Gardi',
    email: 'het@example.com',
    passwordHash: 'hashed-password',
    role: 'USER',
    refreshTokenHash: null as string | null,
    refreshTokenExpiresAt: null as Date | null,
    createdAt: new Date('2026-12-13T10:00:00Z'),
  };

  const registerInput = {
    name: 'Het Gardi',
    email: 'het@example.com',
    password: 'Password123!',
  };

  const loginInput = {
    email: 'het@example.com',
    password: 'Password123!',
  };

  const createRefreshToken = (
    tokenUse: 'access' | 'refresh' = 'refresh',
  ) =>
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

  beforeEach(() => {
    jest.clearAllMocks();

    authService = new AuthService();

    // Get the repository instance created inside AuthService
    mockUserRepo = (UserRepository as unknown as jest.Mock)
      .mock.results[0].value;
  });

  // ==========================================
  // REGISTER
  // ==========================================

  describe('register()', () => {
    it('should register a new user successfully', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      mockUserRepo.create.mockResolvedValue(mockUser);

      mockUserRepo.updateRefreshToken.mockResolvedValue({});

      const result = await authService.register(registerInput);

      expect(mockUserRepo.findByEmail).toHaveBeenCalledWith(
        registerInput.email,
      );

      expect(bcrypt.hash).toHaveBeenCalledWith(
        registerInput.password,
        12,
      );

      expect(mockUserRepo.create).toHaveBeenCalledWith({
        name: registerInput.name,
        email: registerInput.email,
        passwordHash: 'hashed-password',
      });

      expect(result.user).toEqual({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
        createdAt: mockUser.createdAt,
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');

      expect(mockUserRepo.updateRefreshToken).toHaveBeenCalledTimes(1);

      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('should throw ConflictException if email already exists', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);

      await expect(
        authService.register(registerInput),
      ).rejects.toThrow(ConflictException);

      expect(mockUserRepo.create).not.toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
    });

    it('should propagate database errors during registration', async () => {
      mockUserRepo.findByEmail.mockRejectedValue(
        new Error('Database unavailable'),
      );

      await expect(
        authService.register(registerInput),
      ).rejects.toThrow('Database unavailable');
    });

    it('should propagate password hashing errors', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockRejectedValue(
        new Error('Hashing failed'),
      );

      await expect(
        authService.register(registerInput),
      ).rejects.toThrow('Hashing failed');

      expect(mockUserRepo.create).not.toHaveBeenCalled();
    });

    it('should propagate user creation errors', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      mockUserRepo.create.mockRejectedValue(
        new Error('Database insert failed'),
      );

      await expect(
        authService.register(registerInput),
      ).rejects.toThrow('Database insert failed');
    });

    it('should propagate refresh token storage errors', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      mockUserRepo.create.mockResolvedValue(mockUser);

      mockUserRepo.updateRefreshToken.mockRejectedValue(
        new Error('Refresh token storage failed'),
      );

      await expect(
        authService.register(registerInput),
      ).rejects.toThrow('Refresh token storage failed');
    });
  });

  // ==========================================
  // LOGIN
  // ==========================================

  describe('login()', () => {
    it('should login successfully with valid credentials', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockUserRepo.updateRefreshToken.mockResolvedValue({});

      const result = await authService.login(loginInput);

      expect(mockUserRepo.findByEmail).toHaveBeenCalledWith(
        loginInput.email,
      );

      expect(bcrypt.compare).toHaveBeenCalledWith(
        loginInput.password,
        mockUser.passwordHash,
      );

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');

      expect(result.user.email).toBe(mockUser.email);
      expect(result.user.id).toBe(mockUser.id);

      expect(result.user).not.toHaveProperty('passwordHash');

      expect(mockUserRepo.updateRefreshToken).toHaveBeenCalledTimes(1);
    });

    it('should throw UnauthorizedException if user does not exist', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login(loginInput),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(mockUserRepo.updateRefreshToken).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for incorrect password', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.login(loginInput),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserRepo.updateRefreshToken).not.toHaveBeenCalled();
    });

    it('should propagate database errors during login', async () => {
      mockUserRepo.findByEmail.mockRejectedValue(
        new Error('Database unavailable'),
      );

      await expect(
        authService.login(loginInput),
      ).rejects.toThrow('Database unavailable');
    });

    it('should propagate bcrypt comparison errors', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockRejectedValue(
        new Error('Password comparison failed'),
      );

      await expect(
        authService.login(loginInput),
      ).rejects.toThrow('Password comparison failed');
    });
  });

  // ==========================================
  // REFRESH TOKEN
  // ==========================================

  describe('refreshToken()', () => {
    it('should generate new tokens with a valid refresh token', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      mockUserRepo.updateRefreshToken.mockResolvedValue({});

      const result = await authService.refreshToken(refreshToken);

      expect(mockUserRepo.findById).toHaveBeenCalledWith(mockUser.id);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');

      expect(result.refreshToken).not.toBe(refreshToken);

      expect(mockUserRepo.updateRefreshToken).toHaveBeenCalledTimes(1);
    });

    it('should reject an invalid refresh token', async () => {
      await expect(
        authService.refreshToken('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserRepo.findById).not.toHaveBeenCalled();
    });

    it('should reject an access token used as a refresh token', async () => {
      const accessToken = createRefreshToken('access');

      await expect(
        authService.refreshToken(accessToken),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockUserRepo.findById).not.toHaveBeenCalled();
    });

    it('should reject if user does not exist', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue(null);

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject if no refresh token is stored for the user', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: null,
      });

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject if stored refresh token does not match', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: 'different-token',
        refreshTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject if stored refresh token has expired', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: new Date(Date.now() - 1000),
      });

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject a refresh token without a stored expiry date', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: null,
      });

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should propagate errors when saving rotated refresh token', async () => {
      const refreshToken = createRefreshToken();

      mockUserRepo.findById.mockResolvedValue({
        ...mockUser,
        refreshTokenHash: refreshToken,
        refreshTokenExpiresAt: new Date(Date.now() + 3600000),
      });

      mockUserRepo.updateRefreshToken.mockRejectedValue(
        new Error('Token update failed'),
      );

      await expect(
        authService.refreshToken(refreshToken),
      ).rejects.toThrow('Token update failed');
    });
  });

  // ==========================================
  // LOGOUT
  // ==========================================

  describe('logout()', () => {
    it('should successfully clear the stored refresh token', async () => {
      mockUserRepo.clearRefreshToken.mockResolvedValue({});

      await authService.logout(mockUser.id);

      expect(mockUserRepo.clearRefreshToken).toHaveBeenCalledWith(
        mockUser.id,
      );

      expect(mockUserRepo.clearRefreshToken).toHaveBeenCalledTimes(1);
    });

    it('should propagate database errors during logout', async () => {
      mockUserRepo.clearRefreshToken.mockRejectedValue(
        new Error('Database unavailable'),
      );

      await expect(
        authService.logout(mockUser.id),
      ).rejects.toThrow('Database unavailable');
    });
  });
});
