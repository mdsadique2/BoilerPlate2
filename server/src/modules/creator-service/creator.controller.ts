import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../shared/auth.middleware.ts';
import { UnauthorizedError } from '../../shared/errors.ts';
import type { CreatorService } from './creator.service.ts';

export class CreatorController {
  private readonly service: CreatorService;

  constructor(service: CreatorService) {
    this.service = service;
  }

  createDraft = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const content = this.service.createDraft(req.authUser.sub, req.body);
      res.status(201).json({ content });
    } catch (err) {
      next(err);
    }
  };

  estimatePrice = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const result = this.service.estimatePrice(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  forecast = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const forecast = this.service.forecast(req.body);
      res.json({ forecast });
    } catch (err) {
      next(err);
    }
  };

  listContent = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const content = this.service.listContent(req.authUser.sub, String(req.params.id), req.body);
      res.json({ content });
    } catch (err) {
      next(err);
    }
  };

  getMyListings = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const contents = this.service.getMyListings(req.authUser.sub);
      res.json({ contents });
    } catch (err) {
      next(err);
    }
  };

  delistContent = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const content = this.service.delistContent(req.authUser.sub, String(req.params.id));
      res.json({ content });
    } catch (err) {
      next(err);
    }
  };

  updateContentPrice = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const content = this.service.updateContentPrice(
        req.authUser.sub,
        String(req.params.id),
        Number(req.body?.priceCents),
      );
      res.json({ content });
    } catch (err) {
      next(err);
    }
  };
}
