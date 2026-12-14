import crypto from 'node:crypto';
import type { SupportedCurrency } from '../../shared/currency.service.ts';

export interface ChargeRequest {
  buyerId: string;
  amountCents: number;
  currency: SupportedCurrency;
}

export interface ChargeResult {
  provider: string;
  providerRef: string;
  succeeded: boolean;
}

export interface PaymentGateway {
  charge(request: ChargeRequest): ChargeResult;
}

export class SimulatedUsdGateway implements PaymentGateway {
  charge(request: ChargeRequest): ChargeResult {
    return {
      provider: 'sim_usd_gateway',
      providerRef: `sim_${request.currency.toLowerCase()}_${crypto.randomUUID().slice(0, 10)}`,
      succeeded: request.amountCents > 0,
    };
  }
}

export const paymentGateway = new SimulatedUsdGateway();
