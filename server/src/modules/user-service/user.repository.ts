import type { DatabaseSync } from 'node:sqlite';
import type { UserRecord } from './user.types.ts';

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  bio: string;
  preferred_locale: 'en' | 'ar';
  created_at: string;
}

function mapUserRow(row: UserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    bio: row.bio,
    preferredLocale: row.preferred_locale,
    createdAt: row.created_at,
  };
}

export class UserRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  countAll(): number {
    const row = this.db.prepare('SELECT COUNT(*) as total FROM users').get() as { total: number };
    return row.total;
  }

  findByEmail(email: string): UserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM users WHERE lower(email) = lower(?) LIMIT 1')
      .get(email) as UserRow | undefined;
    return row ? mapUserRow(row) : null;
  }

  findById(id: string): UserRecord | null {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(id) as UserRow | undefined;
    return row ? mapUserRow(row) : null;
  }

  findManyByIds(ids: string[]): UserRecord[] {
    if (ids.length === 0) return [];
    const uniqueIds = Array.from(new Set(ids));
    const placeholders = uniqueIds.map(() => '?').join(', ');
    const rows = this.db
      .prepare(`SELECT * FROM users WHERE id IN (${placeholders})`)
      .all(...uniqueIds) as unknown as UserRow[];
    return rows.map(mapUserRow);
  }

  listAll(): UserRecord[] {
    const rows = this.db.prepare('SELECT * FROM users ORDER BY created_at ASC').all() as unknown as UserRow[];
    return rows.map(mapUserRow);
  }

  create(user: UserRecord): UserRecord {
    this.db
      .prepare(
        `INSERT INTO users (id, email, password_hash, display_name, bio, preferred_locale, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        user.id,
        user.email,
        user.passwordHash,
        user.displayName,
        user.bio,
        user.preferredLocale,
        user.createdAt,
      );
    return user;
  }

  updateLocale(userId: string, locale: 'en' | 'ar'): void {
    this.db.prepare('UPDATE users SET preferred_locale = ? WHERE id = ?').run(locale, userId);
  }
}
