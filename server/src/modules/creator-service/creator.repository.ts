import type { DatabaseSync } from 'node:sqlite';
import type { SupportedCurrency } from '../../shared/currency.service.ts';
import type {
  CatalogBenchmark,
  ContentStatus,
  ContentType,
  CreatorContentRecord,
  CreatorContentWithSignals,
  PriceHistoryEntry,
  PricingBreakdownItem,
} from './creator.types.ts';

interface CreatorContentRow {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  content_type: ContentType;
  category: string;
  file_size_bytes: number;
  placeholder_svg_key: string;
  suggested_price_cents: number;
  price_cents: number;
  currency: SupportedCurrency;
  is_manual_price: number;
  pricing_reason: string;
  pricing_breakdown_json: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
  listed_at: string | null;
  delisted_at: string | null;
  purchase_count?: number;
  use_count?: number;
}

function mapRow(row: CreatorContentRow): CreatorContentRecord {
  let breakdown: PricingBreakdownItem[] = [];
  try {
    breakdown = JSON.parse(row.pricing_breakdown_json) as PricingBreakdownItem[];
  } catch {
    breakdown = [];
  }

  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    description: row.description,
    contentType: row.content_type,
    category: row.category,
    fileSizeBytes: row.file_size_bytes,
    placeholderSvgKey: row.placeholder_svg_key,
    suggestedPriceCents: row.suggested_price_cents,
    priceCents: row.price_cents,
    currency: row.currency,
    isManualPrice: Boolean(row.is_manual_price),
    pricingReason: row.pricing_reason,
    pricingBreakdown: breakdown,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    listedAt: row.listed_at,
    delistedAt: row.delisted_at,
  };
}

function mapWithSignals(row: CreatorContentRow): CreatorContentWithSignals {
  return {
    ...mapRow(row),
    purchaseCount: Number(row.purchase_count ?? 0),
    useCount: Number(row.use_count ?? 0),
  };
}

export class CreatorRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  countAll(): number {
    const row = this.db.prepare('SELECT COUNT(*) as total FROM creator_contents').get() as { total: number };
    return row.total;
  }

  create(record: CreatorContentRecord): CreatorContentRecord {
    this.db
      .prepare(
        `INSERT INTO creator_contents (
          id, creator_id, title, description, content_type, category, file_size_bytes,
          placeholder_svg_key, suggested_price_cents, price_cents, currency,
          is_manual_price, pricing_reason, pricing_breakdown_json, status,
          created_at, updated_at, listed_at, delisted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        record.id,
        record.creatorId,
        record.title,
        record.description,
        record.contentType,
        record.category,
        record.fileSizeBytes,
        record.placeholderSvgKey,
        record.suggestedPriceCents,
        record.priceCents,
        record.currency,
        record.isManualPrice ? 1 : 0,
        record.pricingReason,
        JSON.stringify(record.pricingBreakdown),
        record.status,
        record.createdAt,
        record.updatedAt,
        record.listedAt,
        record.delistedAt,
      );

    this.db
      .prepare(
        `INSERT OR IGNORE INTO content_market_signals (content_id, purchase_count, use_count, last_signal_at)
         VALUES (?, 0, 0, NULL)`,
      )
      .run(record.id);

    return record;
  }

  findById(id: string): CreatorContentWithSignals | null {
    const row = this.db
      .prepare(
        `SELECT c.*, COALESCE(s.purchase_count, 0) as purchase_count, COALESCE(s.use_count, 0) as use_count
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         WHERE c.id = ? LIMIT 1`,
      )
      .get(id) as CreatorContentRow | undefined;

    return row ? mapWithSignals(row) : null;
  }

  findByIds(ids: string[]): CreatorContentWithSignals[] {
    if (ids.length === 0) return [];
    const uniqueIds = Array.from(new Set(ids));
    const placeholders = uniqueIds.map(() => '?').join(', ');
    const rows = this.db
      .prepare(
        `SELECT c.*, COALESCE(s.purchase_count, 0) as purchase_count, COALESCE(s.use_count, 0) as use_count
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         WHERE c.id IN (${placeholders})`,
      )
      .all(...uniqueIds) as unknown as CreatorContentRow[];

    return rows.map(mapWithSignals);
  }

  findByCreator(creatorId: string): CreatorContentWithSignals[] {
    const rows = this.db
      .prepare(
        `SELECT c.*, COALESCE(s.purchase_count, 0) as purchase_count, COALESCE(s.use_count, 0) as use_count
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         WHERE c.creator_id = ?
         ORDER BY c.updated_at DESC`,
      )
      .all(creatorId) as unknown as CreatorContentRow[];

    return rows.map(mapWithSignals);
  }

  findListed(filters?: {
    search?: string;
    contentType?: ContentType | 'all';
    category?: string;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  }): CreatorContentWithSignals[] {
    const conditions: string[] = [`c.status = 'listed'`];
    const params: (string | number)[] = [];

    if (filters?.contentType && filters.contentType !== 'all') {
      conditions.push('c.content_type = ?');
      params.push(filters.contentType);
    }

    if (filters?.category && filters.category !== 'all') {
      conditions.push('lower(c.category) = lower(?)');
      params.push(filters.category);
    }

    if (filters?.search && filters.search.trim().length > 0) {
      const term = `%${filters.search.trim().toLowerCase()}%`;
      conditions.push('(lower(c.title) LIKE ? OR lower(c.description) LIKE ? OR lower(c.category) LIKE ?)');
      params.push(term, term, term);
    }

    let orderBy = 'c.listed_at DESC, c.created_at DESC';
    if (filters?.sort === 'price_asc') {
      orderBy = 'c.price_cents ASC';
    } else if (filters?.sort === 'price_desc') {
      orderBy = 'c.price_cents DESC';
    } else if (filters?.sort === 'popular') {
      orderBy = 'purchase_count DESC, use_count DESC, c.listed_at DESC';
    }

    const rows = this.db
      .prepare(
        `SELECT c.*, COALESCE(s.purchase_count, 0) as purchase_count, COALESCE(s.use_count, 0) as use_count
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         WHERE ${conditions.join(' AND ')}
         ORDER BY ${orderBy}`,
      )
      .all(...params) as unknown as CreatorContentRow[];

    return rows.map(mapWithSignals);
  }

  updateListing(params: {
    id: string;
    suggestedPriceCents: number;
    priceCents: number;
    isManualPrice: boolean;
    pricingReason: string;
    pricingBreakdown: PricingBreakdownItem[];
    status: ContentStatus;
    listedAt: string;
    updatedAt: string;
  }): void {
    this.db
      .prepare(
        `UPDATE creator_contents
         SET suggested_price_cents = ?,
             price_cents = ?,
             is_manual_price = ?,
             pricing_reason = ?,
             pricing_breakdown_json = ?,
             status = ?,
             listed_at = ?,
             delisted_at = NULL,
             updated_at = ?
         WHERE id = ?`,
      )
      .run(
        params.suggestedPriceCents,
        params.priceCents,
        params.isManualPrice ? 1 : 0,
        params.pricingReason,
        JSON.stringify(params.pricingBreakdown),
        params.status,
        params.listedAt,
        params.updatedAt,
        params.id,
      );
  }

  markDelisted(id: string, timestamp: string): void {
    this.db
      .prepare(
        `UPDATE creator_contents
         SET status = 'delisted', delisted_at = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(timestamp, timestamp, id);
  }

  incrementPurchaseSignal(contentId: string, timestamp: string): void {
    this.db
      .prepare(
        `INSERT INTO content_market_signals (content_id, purchase_count, use_count, last_signal_at)
         VALUES (?, 1, 0, ?)
         ON CONFLICT(content_id) DO UPDATE SET
           purchase_count = purchase_count + 1,
           last_signal_at = excluded.last_signal_at`,
      )
      .run(contentId, timestamp);
  }

  incrementUseSignal(contentId: string, timestamp: string): void {
    this.db
      .prepare(
        `INSERT INTO content_market_signals (content_id, purchase_count, use_count, last_signal_at)
         VALUES (?, 0, 1, ?)
         ON CONFLICT(content_id) DO UPDATE SET
           use_count = use_count + 1,
           last_signal_at = excluded.last_signal_at`,
      )
      .run(contentId, timestamp);
  }

  getBenchmarks(contentType: ContentType, category: string): CatalogBenchmark {
    const typeStats = this.db
      .prepare(
        `SELECT
           COUNT(*) as listed_count,
           COALESCE(AVG(c.price_cents), 0) as avg_price,
           COALESCE(SUM(s.purchase_count), 0) as total_purchases,
           COALESCE(SUM(s.use_count), 0) as total_uses
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         WHERE c.status = 'listed' AND c.content_type = ?`,
      )
      .get(contentType) as {
      listed_count: number;
      avg_price: number;
      total_purchases: number;
      total_uses: number;
    };

    const catStats = this.db
      .prepare(
        `SELECT
           COUNT(*) as listed_count,
           COALESCE(AVG(price_cents), 0) as avg_price
         FROM creator_contents
         WHERE status = 'listed' AND lower(category) = lower(?)`,
      )
      .get(category || 'General') as {
      listed_count: number;
      avg_price: number;
    };

    return {
      listedCountForType: Number(typeStats.listed_count ?? 0),
      avgPriceForTypeCents: Math.round(Number(typeStats.avg_price ?? 0)),
      totalPurchasesForType: Number(typeStats.total_purchases ?? 0),
      totalUsesForType: Number(typeStats.total_uses ?? 0),
      listedCountForCategory: Number(catStats.listed_count ?? 0),
      avgPriceForCategoryCents: Math.round(Number(catStats.avg_price ?? 0)),
    };
  }

  findAll(): CreatorContentWithSignals[] {
    const rows = this.db
      .prepare(
        `SELECT c.*, COALESCE(s.purchase_count, 0) as purchase_count, COALESCE(s.use_count, 0) as use_count
         FROM creator_contents c
         LEFT JOIN content_market_signals s ON s.content_id = c.id
         ORDER BY c.created_at ASC`,
      )
      .all() as unknown as CreatorContentRow[];
    return rows.map(mapWithSignals);
  }

  addPriceHistory(entry: PriceHistoryEntry): void {
    this.db
      .prepare(
        `INSERT INTO content_price_history (
          id, content_id, price_cents, suggested_price_cents, currency, is_manual_price, reason, recorded_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        entry.id,
        entry.contentId,
        entry.priceCents,
        entry.suggestedPriceCents,
        entry.currency,
        entry.isManualPrice ? 1 : 0,
        entry.reason,
        entry.recordedAt,
      );
  }

  getPriceHistory(contentId: string): PriceHistoryEntry[] {
    const rows = this.db
      .prepare(
        `SELECT * FROM content_price_history
         WHERE content_id = ?
         ORDER BY recorded_at ASC`,
      )
      .all(contentId) as unknown as Array<{
      id: string;
      content_id: string;
      price_cents: number;
      suggested_price_cents: number;
      currency: SupportedCurrency;
      is_manual_price: number;
      reason: string;
      recorded_at: string;
    }>;

    return rows.map((r) => ({
      id: r.id,
      contentId: r.content_id,
      priceCents: r.price_cents,
      suggestedPriceCents: r.suggested_price_cents,
      currency: r.currency,
      isManualPrice: Boolean(r.is_manual_price),
      reason: r.reason,
      recordedAt: r.recorded_at,
    }));
  }

  updatePrice(params: {
    id: string;
    suggestedPriceCents: number;
    priceCents: number;
    isManualPrice: boolean;
    pricingReason: string;
    pricingBreakdown: PricingBreakdownItem[];
    updatedAt: string;
  }): void {
    this.db
      .prepare(
        `UPDATE creator_contents
         SET suggested_price_cents = ?,
             price_cents = ?,
             is_manual_price = ?,
             pricing_reason = ?,
             pricing_breakdown_json = ?,
             updated_at = ?
         WHERE id = ?`,
      )
      .run(
        params.suggestedPriceCents,
        params.priceCents,
        params.isManualPrice ? 1 : 0,
        params.pricingReason,
        JSON.stringify(params.pricingBreakdown),
        params.updatedAt,
        params.id,
      );
  }
}
