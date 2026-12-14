import { apiRequest } from './apiClient.ts';
import type { PaymentOrderDto } from './types.ts';

export const paymentApi = {
  getOrders(): Promise<{ orders: PaymentOrderDto[] }> {
    return apiRequest('/api/payments/orders');
  },
};
