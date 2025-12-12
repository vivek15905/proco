import { requireEnv } from '@monorepo/config';
import { decode, sign, verify } from 'jsonwebtoken';

import { TokenPayload } from '../types';

export function generateAccessToken(payload: TokenPayload): string {
  const secret = requireEnv('JWT_SECRET');
  const expiresIn = process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || '1h';

  return sign(payload, secret, { expiresIn } as any);
}

export function generateRefreshToken(payload: TokenPayload): string {
  const secret = requireEnv('JWT_REFRESH_TOKEN_SECRET');
  const expiresIn = process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || '7d';

  return sign(payload, secret, { expiresIn } as any);
}

export function verifyAccessToken(token: string): TokenPayload {
  const secret = requireEnv('JWT_SECRET');
  return verify(token, secret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  const secret = requireEnv('JWT_REFRESH_TOKEN_SECRET');
  return verify(token, secret) as TokenPayload;
}

export function decodeToken(token: string): any {
  return decode(token);
}
