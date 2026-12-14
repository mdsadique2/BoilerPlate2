import cors from 'cors';
import express from 'express';
import { getDatabase } from './config/database.ts';
import { BuyerController } from './modules/buyer-service/buyer.controller.ts';
import { BuyerRepository } from './modules/buyer-service/buyer.repository.ts';
import { createBuyerRouter } from './modules/buyer-service/buyer.routes.ts';
import { initBuyerSchema } from './modules/buyer-service/buyer.schema.ts';
import { BuyerService } from './modules/buyer-service/buyer.service.ts';
import { CreatorController } from './modules/creator-service/creator.controller.ts';
import { CreatorRepository } from './modules/creator-service/creator.repository.ts';
import { createCreatorRouter } from './modules/creator-service/creator.routes.ts';
import { initCreatorSchema } from './modules/creator-service/creator.schema.ts';
import { CreatorService } from './modules/creator-service/creator.service.ts';
import { PaymentController } from './modules/payment-service/payment.controller.ts';
import { PaymentRepository } from './modules/payment-service/payment.repository.ts';
import { createPaymentRouter } from './modules/payment-service/payment.routes.ts';
import { initPaymentSchema } from './modules/payment-service/payment.schema.ts';
import { PaymentService } from './modules/payment-service/payment.service.ts';
import { UserController } from './modules/user-service/user.controller.ts';
import { UserRepository } from './modules/user-service/user.repository.ts';
import { createUserRouter } from './modules/user-service/user.routes.ts';
import { initUserSchema } from './modules/user-service/user.schema.ts';
import { UserService } from './modules/user-service/user.service.ts';
import { seedInitialData } from './seed/seedData.ts';
import { errorHandler } from './shared/errors.ts';

export function createApp() {
  const db = getDatabase();

  // Initialize segregated schemas per domain service
  initUserSchema(db);
  initCreatorSchema(db);
  initPaymentSchema(db);
  initBuyerSchema(db);

  // Compose service graph strictly through service boundaries
  const userRepo = new UserRepository(db);
  const userService = new UserService(userRepo);
  const userController = new UserController(userService);

  const creatorRepo = new CreatorRepository(db);
  const creatorService = new CreatorService(creatorRepo);
  const creatorController = new CreatorController(creatorService);

  const paymentRepo = new PaymentRepository(db);
  const paymentService = new PaymentService(paymentRepo);
  const paymentController = new PaymentController(paymentService);

  const buyerRepo = new BuyerRepository(db);
  const buyerService = new BuyerService(buyerRepo, creatorService, paymentService, userService);
  const buyerController = new BuyerController(buyerService);

  seedInitialData({
    userRepo,
    userService,
    creatorRepo,
    buyerService,
  });

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, services: ['user-service', 'creator-service', 'buyer-service', 'payment-service'] });
  });

  app.use('/api/users', createUserRouter(userController));
  app.use('/api/creator', createCreatorRouter(creatorController));
  app.use('/api/buyer', createBuyerRouter(buyerController));
  app.use('/api/payments', createPaymentRouter(paymentController));

  app.use(errorHandler);

  return app;
}
