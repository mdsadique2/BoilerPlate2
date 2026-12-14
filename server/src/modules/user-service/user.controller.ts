import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../../shared/auth.middleware.ts';
import { UnauthorizedError } from '../../shared/errors.ts';
import type { UserService } from './user.service.ts';

export class UserController {
  private readonly service: UserService;

  constructor(service: UserService) {
    this.service = service;
  }

  register = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = this.service.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  login = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = this.service.login(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  listDemoAccounts = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const accounts = this.service.listDemoAccounts();
      res.json({ accounts });
    } catch (err) {
      next(err);
    }
  };

  demoLogin = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = this.service.demoLogin(String(req.body?.userId ?? ''));
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  me = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const user = this.service.getProfile(req.authUser.sub);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };

  updateLocale = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const user = this.service.updateLocale(req.authUser.sub, req.body?.locale);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  };
}
