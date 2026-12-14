import { Router } from 'express';
import { requireAuth } from '../../shared/auth.middleware.ts';
import type { PaymentController } from './payment.controller.ts';

export function createPaymentRouter(controller: PaymentController): Router {
  const router = Router();

  router.use(requireAuth);
  router.get('/orders', controller.getMyOrders);

  return router;
}
