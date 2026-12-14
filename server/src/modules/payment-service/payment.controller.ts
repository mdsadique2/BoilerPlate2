import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../shared/auth.middleware.ts';
import { UnauthorizedError } from '../../shared/errors.ts';
import type { PaymentService } from './payment.service.ts';

export class PaymentController {
  private readonly service: PaymentService;

  constructor(service: PaymentService) {
    this.service = service;
  }

  getMyOrders = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const orders = this.service.getOrdersForBuyer(req.authUser.sub);
      res.json({ orders });
    } catch (err) {
      next(err);
    }
  };
}
