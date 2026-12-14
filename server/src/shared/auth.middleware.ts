import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';
import { UnauthorizedError } from './errors.ts';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  displayName: string;
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthTokenPayload;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, 'base64').toString('utf8');
}

export function signAuthToken(payload: Omit<AuthTokenPayload, 'iat' | 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: AuthTokenPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };

  const headerSegment = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadSegment = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${headerSegment}.${payloadSegment}`)
    .digest();

  return `${headerSegment}.${payloadSegment}.${base64UrlEncode(signature)}`;
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new UnauthorizedError('Invalid authentication token');
  }

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', env.jwtSecret).update(`${headerSegment}.${payloadSegment}`).digest(),
  );

  const actualBuf = Buffer.from(signatureSegment);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    throw new UnauthorizedError('Invalid token signature');
  }

  const parsed = JSON.parse(base64UrlDecode(payloadSegment)) as AuthTokenPayload;
  if (parsed.exp < Math.floor(Date.now() / 1000)) {
    throw new UnauthorizedError('Authentication token expired');
  }
  return parsed;
}

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing Bearer authorization header'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  try {
    req.authUser = verifyAuthToken(token);
    next();
  } catch (error) {
    next(error);
  }
}
