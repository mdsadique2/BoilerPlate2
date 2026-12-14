import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../shared/auth.middleware.ts';
import { UnauthorizedError } from '../../shared/errors.ts';
import type { ContentType } from '../creator-service/creator.types.ts';
import type { BuyerService } from './buyer.service.ts';

export class BuyerController {
  private readonly service: BuyerService;

  constructor(service: BuyerService) {
    this.service = service;
  }

  getCatalog = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const items = this.service.getCatalog(req.authUser.sub, {
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        contentType:
          typeof req.query.contentType === 'string'
            ? (req.query.contentType as ContentType | 'all')
            : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        sort:
          typeof req.query.sort === 'string'
            ? (req.query.sort as 'newest' | 'price_asc' | 'price_desc' | 'popular')
            : undefined,
      });
      res.json({ items });
    } catch (err) {
      next(err);
    }
  };

  getCart = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const items = this.service.getCart(req.authUser.sub);
      res.json({ items });
    } catch (err) {
      next(err);
    }
  };

  addToCart = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const items = this.service.addToCart(req.authUser.sub, String(req.body?.contentId ?? ''));
      res.status(201).json({ items });
    } catch (err) {
      next(err);
    }
  };

  removeFromCart = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const items = this.service.removeFromCart(req.authUser.sub, String(req.params.contentId));
      res.json({ items });
    } catch (err) {
      next(err);
    }
  };

  checkout = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const contentIds = Array.isArray(req.body?.contentIds)
        ? (req.body.contentIds as string[])
        : undefined;
      const result = this.service.checkout(req.authUser.sub, contentIds);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  getLibrary = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const items = this.service.getLibrary(req.authUser.sub, {
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        contentType:
          typeof req.query.contentType === 'string'
            ? (req.query.contentType as ContentType | 'all')
            : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        sort:
          typeof req.query.sort === 'string'
            ? (req.query.sort as 'newest' | 'price_asc' | 'price_desc')
            : undefined,
      });
      res.json({ items });
    } catch (err) {
      next(err);
    }
  };

  useContent = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const content = this.service.useContent(req.authUser.sub, String(req.params.contentId));
      res.json({ content });
    } catch (err) {
      next(err);
    }
  };

  getContentDetail = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.authUser) throw new UnauthorizedError();
      const detail = this.service.getContentDetail(req.authUser.sub, String(req.params.contentId));
      res.json({ detail });
    } catch (err) {
      next(err);
    }
  };
}
