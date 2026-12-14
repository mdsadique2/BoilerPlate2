import { Router } from 'express';
import { requireAuth } from '../../shared/auth.middleware.ts';
import type { BuyerController } from './buyer.controller.ts';

export function createBuyerRouter(controller: BuyerController): Router {
  const router = Router();

  router.use(requireAuth);

  router.get('/catalog', controller.getCatalog);
  router.get('/catalog/:contentId', controller.getContentDetail);
  router.get('/cart', controller.getCart);
  router.post('/cart', controller.addToCart);
  router.delete('/cart/:contentId', controller.removeFromCart);
  router.post('/checkout', controller.checkout);
  router.get('/library', controller.getLibrary);
  router.post('/use/:contentId', controller.useContent);

  return router;
}
