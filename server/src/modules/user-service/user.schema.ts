import type { DatabaseSync } from 'node:sqlite';

export function initUserSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      preferred_locale TEXT NOT NULL DEFAULT 'en',
      created_at TEXT NOT NULL
    );
  `);
}
