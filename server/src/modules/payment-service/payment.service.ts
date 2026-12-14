import crypto from 'node:crypto';
import type { SupportedCurrency } from '../../shared/currency.service.ts';
import { AppError, ValidationError } from '../../shared/errors.ts';
import { paymentGateway, type PaymentGateway } from './payment.gateway.ts';
import { PaymentRepository } from './payment.repository.ts';
import type { OrderWithItems, PaymentOrderItemInput } from './payment.types.ts';

export class PaymentService {
  private readonly repo: PaymentRepository;
  private readonly gateway: PaymentGateway;

  constructor(repo: PaymentRepository, gateway: PaymentGateway = paymentGateway) {
    this.repo = repo;
    this.gateway = gateway;
  }

  processOrder(params: {
    buyerId: string;
    items: PaymentOrderItemInput[];
    currency?: SupportedCurrency;
    createdAt?: string;
  }): OrderWithItems {
    if (!params.items || params.items.length === 0) {
      throw new ValidationError('Order must contain at least one item');
    }

    const currency = params.currency ?? 'USD';
    const totalAmountCents = params.items.reduce((sum, item) => sum + item.unitPriceCents, 0);
    if (totalAmountCents <= 0) {
      throw new ValidationError('Order total must be greater than zero');
    }

    const chargeResult = this.gateway.charge({
      buyerId: params.buyerId,
      amountCents: totalAmountCents,
      currency,
    });

    if (!chargeResult.succeeded) {
      throw new AppError('Simulated payment failed', 402, 'PAYMENT_FAILED');
    }

    const createdAt = params.createdAt ?? new Date().toISOString();
    const orderId = `ord_${crypto.randomUUID().slice(0, 10)}`;

    return this.repo.createOrderBundle({
      order: {
        id: orderId,
        buyerId: params.buyerId,
        totalAmountCents,
        currency,
        status: 'succeeded',
        createdAt,
      },
      items: params.items.map((item) => ({
        id: `oi_${crypto.randomUUID().slice(0, 10)}`,
        orderId,
        contentId: item.contentId,
        creatorId: item.creatorId,
        unitPriceCents: item.unitPriceCents,
        currency: item.currency,
      })),
      transaction: {
        id: `tx_${crypto.randomUUID().slice(0, 10)}`,
        orderId,
        provider: chargeResult.provider,
        providerRef: chargeResult.providerRef,
        amountCents: totalAmountCents,
        currency,
        status: 'succeeded',
        createdAt,
      },
    });
  }

  getOrdersForBuyer(buyerId: string): OrderWithItems[] {
    return this.repo.findOrdersByBuyer(buyerId);
  }
}
