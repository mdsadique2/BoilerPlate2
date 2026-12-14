import type { DatabaseSync } from 'node:sqlite';

export function initBuyerSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      content_id TEXT NOT NULL,
      added_at TEXT NOT NULL,
      UNIQUE(buyer_id, content_id)
    );

    CREATE INDEX IF NOT EXISTS idx_cart_items_buyer ON cart_items(buyer_id);

    CREATE TABLE IF NOT EXISTS purchased_library (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      content_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      purchase_price_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      purchased_at TEXT NOT NULL,
      last_used_at TEXT,
      use_count INTEGER NOT NULL DEFAULT 0,
      UNIQUE(buyer_id, content_id)
    );

    CREATE INDEX IF NOT EXISTS idx_purchased_library_buyer ON purchased_library(buyer_id);

    CREATE TABLE IF NOT EXISTS usage_events (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      content_id TEXT NOT NULL,
      used_at TEXT NOT NULL
    );
  `);
}
