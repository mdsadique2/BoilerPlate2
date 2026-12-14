import { Router } from 'express';
import { requireAuth } from '../../shared/auth.middleware.ts';
import type { UserController } from './user.controller.ts';

export function createUserRouter(controller: UserController): Router {
  const router = Router();

  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.get('/demo-accounts', controller.listDemoAccounts);
  router.post('/demo-login', controller.demoLogin);
  router.get('/me', requireAuth, controller.me);
  router.patch('/me/locale', requireAuth, controller.updateLocale);

  return router;
}
