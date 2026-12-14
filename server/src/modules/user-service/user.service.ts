import crypto from 'node:crypto';
import { signAuthToken } from '../../shared/auth.middleware.ts';
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from '../../shared/errors.ts';
import { UserRepository } from './user.repository.ts';
import type {
  AuthResponse,
  LoginUserInput,
  RegisterUserInput,
  UserPublicProfile,
  UserRecord,
} from './user.types.ts';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

function toPublicProfile(user: UserRecord): UserPublicProfile {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    bio: user.bio,
    preferredLocale: user.preferredLocale,
    createdAt: user.createdAt,
  };
}

export class UserService {
  private readonly repo: UserRepository;

  constructor(repo: UserRepository) {
    this.repo = repo;
  }

  register(input: RegisterUserInput): AuthResponse {
    const email = input.email?.trim().toLowerCase();
    const displayName = input.displayName?.trim();
    const password = input.password ?? '';

    if (!email || !email.includes('@')) {
      throw new ValidationError('A valid email address is required');
    }
    if (!displayName || displayName.length < 2) {
      throw new ValidationError('Display name must be at least 2 characters');
    }
    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }

    const existing = this.repo.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const created = this.repo.create({
      id: `usr_${crypto.randomUUID().slice(0, 8)}`,
      email,
      passwordHash: hashPassword(password),
      displayName,
      bio: input.bio?.trim() ?? 'Creator & Buyer',
      preferredLocale: 'en',
      createdAt: new Date().toISOString(),
    });

    return this.buildAuthResponse(created);
  }

  login(input: LoginUserInput): AuthResponse {
    const email = input.email?.trim().toLowerCase();
    const password = input.password ?? '';
    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = this.repo.findByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.buildAuthResponse(user);
  }

  listDemoAccounts(): UserPublicProfile[] {
    return this.repo.listAll().map(toPublicProfile);
  }

  demoLogin(userId: string): AuthResponse {
    const user = this.repo.findById(userId);
    if (!user) {
      throw new NotFoundError('Demo account not found');
    }
    return this.buildAuthResponse(user);
  }

  getProfile(userId: string): UserPublicProfile {
    const user = this.repo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return toPublicProfile(user);
  }

  getDisplayNamesMap(userIds: string[]): Map<string, string> {
    const users = this.repo.findManyByIds(userIds);
    const map = new Map<string, string>();
    for (const user of users) {
      map.set(user.id, user.displayName);
    }
    return map;
  }

  updateLocale(userId: string, locale: 'en' | 'ar'): UserPublicProfile {
    if (locale !== 'en' && locale !== 'ar') {
      throw new ValidationError('Unsupported locale');
    }
    this.repo.updateLocale(userId, locale);
    return this.getProfile(userId);
  }

  seedUser(params: {
    id: string;
    email: string;
    password: string;
    displayName: string;
    bio: string;
    createdAt: string;
  }): UserPublicProfile {
    const existing = this.repo.findById(params.id);
    if (existing) return toPublicProfile(existing);

    const created = this.repo.create({
      id: params.id,
      email: params.email,
      passwordHash: hashPassword(params.password),
      displayName: params.displayName,
      bio: params.bio,
      preferredLocale: 'en',
      createdAt: params.createdAt,
    });
    return toPublicProfile(created);
  }

  private buildAuthResponse(user: UserRecord): AuthResponse {
    const token = signAuthToken({
      sub: user.id,
      email: user.email,
      displayName: user.displayName,
    });
    return {
      token,
      user: toPublicProfile(user),
    };
  }
}
