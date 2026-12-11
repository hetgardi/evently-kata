/**
 * modules/auth/controller/auth.controller.ts — Auth Controller
 *
 * Handles authentication endpoints: login, register, token refresh, password reset.
 * Thin layer — extracts input, calls AuthService, returns response.
 *
 * Typical endpoints:
 *   POST /auth/register — create new user account
 *   POST /auth/login — authenticate and return JWT tokens
 *   POST /auth/refresh — refresh access token using refresh token
 *   POST /auth/forgot-password — initiate password reset flow
 *   POST /auth/reset-password — complete password reset
 *   POST /auth/logout — invalidate tokens (if using token blacklisting)
 */

import { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { HttpStatus } from '../../../common/constants/http.constants';
import { AuthService } from '../services/auth.service';

export class AuthController {
  private authService = new AuthService();

  // POST /auth/register
  register = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    generalResponse({
      req,
      res,
      data: result,
      message: 'Registration successful',
      statusCode: HttpStatus.CREATED,
    });

  });

  // POST /auth/login
  login = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });
    
    generalResponse({
      req,
      res,
      data: result,
      message: 'Login successful',
    });
  });

  // POST /auth/refresh
  refreshToken = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.refreshToken(req.body.refreshToken);

    generalResponse({
      req,
      res,
      data: result,
      message: 'Token refreshed successfully',
    });
  });

  // POST /auth/logout
  logout = catchAsync(async (req: Request, res: Response) => {
    await this.authService.logout(req.authUser!.id);

    generalResponse({
      req,
      res,
      message: 'Logout successful',
    });
  });
}
