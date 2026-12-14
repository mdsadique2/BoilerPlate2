import type { DatabaseSync } from 'node:sqlite';
import type { SupportedCurrency } from '../../shared/currency.service.ts';
import type { PurchasedLibraryRecord } from './buyer.types.ts';

interface CartRow {
  id: string;
  buyer_id: string;
  content_id: string;
  added_at: string;
}

interface PurchasedRow {
  id: string;
  buyer_id: string;
  content_id: string;
  order_id: string;
  purchase_price_cents: number;
  currency: SupportedCurrency;
  purchased_at: string;
  last_used_at: string | null;
  use_count: number;
}

function mapPurchased(row: PurchasedRow): PurchasedLibraryRecord {
  return {
    id: row.id,
    buyerId: row.buyer_id,
    contentId: row.content_id,
    orderId: row.order_id,
    purchasePriceCents: row.purchase_price_cents,
    currency: row.currency,
    purchasedAt: row.purchased_at,
    lastUsedAt: row.last_used_at,
    useCount: row.use_count,
  };
}

export class BuyerRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  getCartRows(buyerId: string): CartRow[] {
    return this.db
      .prepare('SELECT * FROM cart_items WHERE buyer_id = ? ORDER BY added_at DESC')
      .all(buyerId) as unknown as CartRow[];
  }

  addToCart(id: string, buyerId: string, contentId: string, addedAt: string): void {
    this.db
      .prepare(
        `INSERT OR IGNORE INTO cart_items (id, buyer_id, content_id, added_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(id, buyerId, contentId, addedAt);
  }

  removeFromCart(buyerId: string, contentId: string): void {
    this.db
      .prepare('DELETE FROM cart_items WHERE buyer_id = ? AND content_id = ?')
      .run(buyerId, contentId);
  }

  clearCartItems(buyerId: string, contentIds: string[]): void {
    if (contentIds.length === 0) return;
    const placeholders = contentIds.map(() => '?').join(', ');
    this.db
      .prepare(`DELETE FROM cart_items WHERE buyer_id = ? AND content_id IN (${placeholders})`)
      .run(buyerId, ...contentIds);
  }

  getPurchasedByBuyer(buyerId: string): PurchasedLibraryRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM purchased_library WHERE buyer_id = ? ORDER BY purchased_at DESC')
      .all(buyerId) as unknown as PurchasedRow[];
    return rows.map(mapPurchased);
  }

  findPurchasedRecord(buyerId: string, contentId: string): PurchasedLibraryRecord | null {
    const row = this.db
      .prepare('SELECT * FROM purchased_library WHERE buyer_id = ? AND content_id = ? LIMIT 1')
      .get(buyerId, contentId) as PurchasedRow | undefined;
    return row ? mapPurchased(row) : null;
  }

  insertPurchasedRecords(records: PurchasedLibraryRecord[]): void {
    const stmt = this.db.prepare(
      `INSERT INTO purchased_library (
        id, buyer_id, content_id, order_id, purchase_price_cents, currency, purchased_at, last_used_at, use_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    for (const r of records) {
      stmt.run(
        r.id,
        r.buyerId,
        r.contentId,
        r.orderId,
        r.purchasePriceCents,
        r.currency,
        r.purchasedAt,
        r.lastUsedAt,
        r.useCount,
      );
    }
  }

  recordUsage(eventId: string, buyerId: string, contentId: string, usedAt: string, isPurchased: boolean): void {
    this.db
      .prepare('INSERT INTO usage_events (id, buyer_id, content_id, used_at) VALUES (?, ?, ?, ?)')
      .run(eventId, buyerId, contentId, usedAt);

    if (isPurchased) {
      this.db
        .prepare(
          `UPDATE purchased_library
           SET use_count = use_count + 1, last_used_at = ?
           WHERE buyer_id = ? AND content_id = ?`,
        )
        .run(usedAt, buyerId, contentId);
    }
  }
}
