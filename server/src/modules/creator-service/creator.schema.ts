import type { DatabaseSync } from 'node:sqlite';

export function initCreatorSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS creator_contents (
      id TEXT PRIMARY KEY,
      creator_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      content_type TEXT NOT NULL,
      category TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      placeholder_svg_key TEXT NOT NULL,
      suggested_price_cents INTEGER NOT NULL DEFAULT 0,
      price_cents INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'USD',
      is_manual_price INTEGER NOT NULL DEFAULT 0,
      pricing_reason TEXT NOT NULL DEFAULT '',
      pricing_breakdown_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      listed_at TEXT,
      delisted_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_creator_contents_status ON creator_contents(status);
    CREATE INDEX IF NOT EXISTS idx_creator_contents_creator ON creator_contents(creator_id);
    CREATE INDEX IF NOT EXISTS idx_creator_contents_type ON creator_contents(content_type);

    CREATE TABLE IF NOT EXISTS content_market_signals (
      content_id TEXT PRIMARY KEY,
      purchase_count INTEGER NOT NULL DEFAULT 0,
      use_count INTEGER NOT NULL DEFAULT 0,
      last_signal_at TEXT
    );

    CREATE TABLE IF NOT EXISTS content_price_history (
      id TEXT PRIMARY KEY,
      content_id TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      suggested_price_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      is_manual_price INTEGER NOT NULL DEFAULT 0,
      reason TEXT NOT NULL DEFAULT '',
      recorded_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_price_history_content ON content_price_history(content_id, recorded_at);
  `);
}
