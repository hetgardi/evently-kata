/**
 * @file auth.types.ts
 * @description This file contains the type definitions for authentication-related data structures.
 */

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

export type AuthTokenPayload = {
  sub: string;
  email: string;
  role: string;
  tokenUse: 'access' | 'refresh';
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};
