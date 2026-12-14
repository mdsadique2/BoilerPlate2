import type { SupportedCurrency } from '../../shared/currency.service.ts';

export type OrderStatus = 'succeeded' | 'failed';

export interface PaymentOrderItemInput {
  contentId: string;
  creatorId: string;
  unitPriceCents: number;
  currency: SupportedCurrency;
}

export interface PaymentOrderRecord {
  id: string;
  buyerId: string;
  totalAmountCents: number;
  currency: SupportedCurrency;
  status: OrderStatus;
  createdAt: string;
}

export interface PaymentOrderItemRecord {
  id: string;
  orderId: string;
  contentId: string;
  creatorId: string;
  unitPriceCents: number;
  currency: SupportedCurrency;
}

export interface PaymentTransactionRecord {
  id: string;
  orderId: string;
  provider: string;
  providerRef: string;
  amountCents: number;
  currency: SupportedCurrency;
  status: OrderStatus;
  createdAt: string;
}

export interface OrderWithItems extends PaymentOrderRecord {
  items: PaymentOrderItemRecord[];
  transaction: PaymentTransactionRecord | null;
}
