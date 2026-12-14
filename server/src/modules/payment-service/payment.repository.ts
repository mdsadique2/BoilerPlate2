import type { DatabaseSync } from 'node:sqlite';
import type { SupportedCurrency } from '../../shared/currency.service.ts';
import type {
  OrderStatus,
  OrderWithItems,
  PaymentOrderItemRecord,
  PaymentOrderRecord,
  PaymentTransactionRecord,
} from './payment.types.ts';

interface OrderRow {
  id: string;
  buyer_id: string;
  total_amount_cents: number;
  currency: SupportedCurrency;
  status: OrderStatus;
  created_at: string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  content_id: string;
  creator_id: string;
  unit_price_cents: number;
  currency: SupportedCurrency;
}

interface TxRow {
  id: string;
  order_id: string;
  provider: string;
  provider_ref: string;
  amount_cents: number;
  currency: SupportedCurrency;
  status: OrderStatus;
  created_at: string;
}

export class PaymentRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  createOrderBundle(params: {
    order: PaymentOrderRecord;
    items: PaymentOrderItemRecord[];
    transaction: PaymentTransactionRecord;
  }): OrderWithItems {
    this.db.exec('BEGIN');
    try {
      this.db
        .prepare(
          `INSERT INTO payment_orders (id, buyer_id, total_amount_cents, currency, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(
          params.order.id,
          params.order.buyerId,
          params.order.totalAmountCents,
          params.order.currency,
          params.order.status,
          params.order.createdAt,
        );

      const itemStmt = this.db.prepare(
        `INSERT INTO payment_order_items (id, order_id, content_id, creator_id, unit_price_cents, currency)
         VALUES (?, ?, ?, ?, ?, ?)`,
      );
      for (const item of params.items) {
        itemStmt.run(
          item.id,
          item.orderId,
          item.contentId,
          item.creatorId,
          item.unitPriceCents,
          item.currency,
        );
      }

      this.db
        .prepare(
          `INSERT INTO payment_transactions (id, order_id, provider, provider_ref, amount_cents, currency, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          params.transaction.id,
          params.transaction.orderId,
          params.transaction.provider,
          params.transaction.providerRef,
          params.transaction.amountCents,
          params.transaction.currency,
          params.transaction.status,
          params.transaction.createdAt,
        );

      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return {
      ...params.order,
      items: params.items,
      transaction: params.transaction,
    };
  }

  findOrdersByBuyer(buyerId: string): OrderWithItems[] {
    const orderRows = this.db
      .prepare('SELECT * FROM payment_orders WHERE buyer_id = ? ORDER BY created_at DESC')
      .all(buyerId) as unknown as OrderRow[];

    return orderRows.map((o) => {
      const itemRows = this.db
        .prepare('SELECT * FROM payment_order_items WHERE order_id = ?')
        .all(o.id) as unknown as OrderItemRow[];
      const txRow = this.db
        .prepare('SELECT * FROM payment_transactions WHERE order_id = ? LIMIT 1')
        .get(o.id) as TxRow | undefined;

      return {
        id: o.id,
        buyerId: o.buyer_id,
        totalAmountCents: o.total_amount_cents,
        currency: o.currency,
        status: o.status,
        createdAt: o.created_at,
        items: itemRows.map((i) => ({
          id: i.id,
          orderId: i.order_id,
          contentId: i.content_id,
          creatorId: i.creator_id,
          unitPriceCents: i.unit_price_cents,
          currency: i.currency,
        })),
        transaction: txRow
          ? {
              id: txRow.id,
              orderId: txRow.order_id,
              provider: txRow.provider,
              providerRef: txRow.provider_ref,
              amountCents: txRow.amount_cents,
              currency: txRow.currency,
              status: txRow.status,
              createdAt: txRow.created_at,
            }
          : null,
      };
    });
  }
}
