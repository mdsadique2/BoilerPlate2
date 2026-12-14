import { Router } from 'express';
import { requireAuth } from '../../shared/auth.middleware.ts';
import type { CreatorController } from './creator.controller.ts';

export function createCreatorRouter(controller: CreatorController): Router {
  const router = Router();

  router.use(requireAuth);

  router.post('/contents/draft', controller.createDraft);
  router.post('/contents/price-estimate', controller.estimatePrice);
  router.post('/contents/forecast', controller.forecast);
  router.post('/contents/:id/list', controller.listContent);
  router.get('/contents/mine', controller.getMyListings);
  router.post('/contents/:id/delist', controller.delistContent);
  router.patch('/contents/:id/price', controller.updateContentPrice);

  return router;
}
