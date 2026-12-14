import type { DatabaseSync } from 'node:sqlite';

export function initPaymentSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS payment_orders (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      total_amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_payment_orders_buyer ON payment_orders(buyer_id);

    CREATE TABLE IF NOT EXISTS payment_order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      content_id TEXT NOT NULL,
      creator_id TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD'
    );

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      provider_ref TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}
