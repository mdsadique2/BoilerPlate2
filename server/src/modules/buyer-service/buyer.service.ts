import crypto from 'node:crypto';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../shared/errors.ts';
import { eventBus } from '../../shared/event-bus.ts';
import type { CreatorService } from '../creator-service/creator.service.ts';
import type { ContentType } from '../creator-service/creator.types.ts';
import type { PaymentService } from '../payment-service/payment.service.ts';
import type { OrderWithItems } from '../payment-service/payment.types.ts';
import type { UserService } from '../user-service/user.service.ts';
import { BuyerRepository } from './buyer.repository.ts';
import type {
  CartItemDto,
  CatalogItemDto,
  ContentDetailDto,
  ContentUsagePayload,
  OwnershipStatus,
  PurchasedLibraryItemDto,
  PurchasedLibraryRecord,
} from './buyer.types.ts';

export class BuyerService {
  private readonly repo: BuyerRepository;
  private readonly creatorService: CreatorService;
  private readonly paymentService: PaymentService;
  private readonly userService: UserService;

  constructor(
    repo: BuyerRepository,
    creatorService: CreatorService,
    paymentService: PaymentService,
    userService: UserService,
  ) {
    this.repo = repo;
    this.creatorService = creatorService;
    this.paymentService = paymentService;
    this.userService = userService;
  }

  getCatalog(
    buyerId: string,
    filters?: {
      search?: string;
      contentType?: ContentType | 'all';
      category?: string;
      sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
    },
  ): CatalogItemDto[] {
    const listed = this.creatorService.listActiveCatalog(filters);
    const purchased = this.repo.getPurchasedByBuyer(buyerId);
    const purchasedSet = new Set(purchased.map((p) => p.contentId));
    const cartRows = this.repo.getCartRows(buyerId);
    const cartSet = new Set(cartRows.map((c) => c.content_id));

    const creatorNames = this.userService.getDisplayNamesMap(listed.map((c) => c.creatorId));

    return listed.map((item) => {
      let ownershipStatus: OwnershipStatus = 'available';
      if (item.creatorId === buyerId) {
        ownershipStatus = 'creator_owned';
      } else if (purchasedSet.has(item.id)) {
        ownershipStatus = 'purchased';
      }

      return {
        id: item.id,
        creatorId: item.creatorId,
        creatorDisplayName: creatorNames.get(item.creatorId) ?? 'Creator',
        title: item.title,
        description: item.description,
        contentType: item.contentType,
        category: item.category,
        fileSizeBytes: item.fileSizeBytes,
        placeholderSvgKey: item.placeholderSvgKey,
        priceCents: item.priceCents,
        suggestedPriceCents: item.suggestedPriceCents,
        currency: item.currency,
        isManualPrice: item.isManualPrice,
        status: item.status,
        listedAt: item.listedAt,
        purchaseCount: item.purchaseCount,
        useCount: item.useCount,
        ownershipStatus,
        inCart: ownershipStatus === 'available' && cartSet.has(item.id),
      };
    });
  }

  getCart(buyerId: string): CartItemDto[] {
    const cartRows = this.repo.getCartRows(buyerId);
    if (cartRows.length === 0) return [];

    const contents = this.creatorService.getContentsByIds(cartRows.map((r) => r.content_id));
    const contentMap = new Map(contents.map((c) => [c.id, c]));
    const purchasedSet = new Set(this.repo.getPurchasedByBuyer(buyerId).map((p) => p.contentId));
    const creatorNames = this.userService.getDisplayNamesMap(contents.map((c) => c.creatorId));

    const activeItems: CartItemDto[] = [];
    const staleIds: string[] = [];

    for (const row of cartRows) {
      const content = contentMap.get(row.content_id);
      if (
        !content ||
        content.status !== 'listed' ||
        content.creatorId === buyerId ||
        purchasedSet.has(content.id)
      ) {
        staleIds.push(row.content_id);
        continue;
      }

      activeItems.push({
        contentId: content.id,
        title: content.title,
        contentType: content.contentType,
        category: content.category,
        fileSizeBytes: content.fileSizeBytes,
        placeholderSvgKey: content.placeholderSvgKey,
        creatorDisplayName: creatorNames.get(content.creatorId) ?? 'Creator',
        priceCents: content.priceCents,
        currency: content.currency,
        addedAt: row.added_at,
      });
    }

    if (staleIds.length > 0) {
      this.repo.clearCartItems(buyerId, staleIds);
    }

    return activeItems;
  }

  addToCart(buyerId: string, contentId: string): CartItemDto[] {
    const content = this.creatorService.getContentById(contentId);
    if (!content || content.status !== 'listed') {
      throw new NotFoundError('Content is not available for purchase');
    }
    if (content.creatorId === buyerId) {
      throw new ForbiddenError('You own this content as its creator and do not need to purchase it');
    }
    if (this.repo.findPurchasedRecord(buyerId, contentId)) {
      throw new ConflictError('You have already purchased this content');
    }

    this.repo.addToCart(`crt_${crypto.randomUUID().slice(0, 8)}`, buyerId, contentId, new Date().toISOString());
    return this.getCart(buyerId);
  }

  removeFromCart(buyerId: string, contentId: string): CartItemDto[] {
    this.repo.removeFromCart(buyerId, contentId);
    return this.getCart(buyerId);
  }

  checkout(
    buyerId: string,
    explicitContentIds?: string[],
    purchasedAtOverride?: string,
  ): {
    order: OrderWithItems;
    purchasedItems: PurchasedLibraryRecord[];
  } {
    const targetIds =
      explicitContentIds && explicitContentIds.length > 0
        ? Array.from(new Set(explicitContentIds))
        : this.getCart(buyerId).map((c) => c.contentId);

    if (targetIds.length === 0) {
      throw new ValidationError('No items selected for checkout');
    }

    const contents = this.creatorService.getContentsByIds(targetIds);
    const contentMap = new Map(contents.map((c) => [c.id, c]));

    const validatedContents = targetIds.map((id) => {
      const content = contentMap.get(id);
      if (!content || content.status !== 'listed') {
        throw new ValidationError(`Content ${id} is no longer listed for purchase`);
      }
      if (content.creatorId === buyerId) {
        throw new ForbiddenError(`Cannot purchase your own content: "${content.title}"`);
      }
      if (this.repo.findPurchasedRecord(buyerId, id)) {
        throw new ConflictError(`Content "${content.title}" has already been purchased`);
      }
      return content;
    });

    const timestamp = purchasedAtOverride ?? new Date().toISOString();
    const order = this.paymentService.processOrder({
      buyerId,
      currency: 'USD',
      createdAt: timestamp,
      items: validatedContents.map((c) => ({
        contentId: c.id,
        creatorId: c.creatorId,
        unitPriceCents: c.priceCents,
        currency: c.currency,
      })),
    });

    const purchasedRecords: PurchasedLibraryRecord[] = validatedContents.map((c) => ({
      id: `lib_${crypto.randomUUID().slice(0, 10)}`,
      buyerId,
      contentId: c.id,
      orderId: order.id,
      purchasePriceCents: c.priceCents,
      currency: c.currency,
      purchasedAt: timestamp,
      lastUsedAt: null,
      useCount: 0,
    }));

    this.repo.insertPurchasedRecords(purchasedRecords);
    this.repo.clearCartItems(buyerId, targetIds);

    for (const c of validatedContents) {
      eventBus.publish('content.purchased', {
        contentId: c.id,
        buyerId,
        creatorId: c.creatorId,
        purchasePriceCents: c.priceCents,
        orderId: order.id,
      });
    }

    return { order, purchasedItems: purchasedRecords };
  }

  getLibrary(
    buyerId: string,
    filters?: {
      search?: string;
      contentType?: ContentType | 'all';
      category?: string;
      sort?: 'newest' | 'price_asc' | 'price_desc';
    },
  ): PurchasedLibraryItemDto[] {
    const records = this.repo.getPurchasedByBuyer(buyerId);
    if (records.length === 0) return [];

    const contents = this.creatorService.getContentsByIds(records.map((r) => r.contentId));
    const contentMap = new Map(contents.map((c) => [c.id, c]));
    const creatorNames = this.userService.getDisplayNamesMap(contents.map((c) => c.creatorId));

    let items: PurchasedLibraryItemDto[] = [];
    for (const rec of records) {
      const content = contentMap.get(rec.contentId);
      if (!content) continue;
      items.push({
        contentId: rec.contentId,
        orderId: rec.orderId,
        title: content.title,
        description: content.description,
        contentType: content.contentType,
        category: content.category,
        fileSizeBytes: content.fileSizeBytes,
        placeholderSvgKey: content.placeholderSvgKey,
        creatorId: content.creatorId,
        creatorDisplayName: creatorNames.get(content.creatorId) ?? 'Creator',
        purchasePriceCents: rec.purchasePriceCents,
        currentPriceCents: content.priceCents,
        currency: rec.currency,
        currentStatus: content.status,
        purchasedAt: rec.purchasedAt,
        lastUsedAt: rec.lastUsedAt,
        useCount: rec.useCount,
      });
    }

    if (filters?.contentType && filters.contentType !== 'all') {
      items = items.filter((item) => item.contentType === filters.contentType);
    }
    if (filters?.category && filters.category !== 'all') {
      const catLower = filters.category.toLowerCase();
      items = items.filter((item) => item.category.toLowerCase() === catLower);
    }
    if (filters?.search && filters.search.trim().length > 0) {
      const term = filters.search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term),
      );
    }

    if (filters?.sort === 'price_asc') {
      items.sort((a, b) => a.purchasePriceCents - b.purchasePriceCents);
    } else if (filters?.sort === 'price_desc') {
      items.sort((a, b) => b.purchasePriceCents - a.purchasePriceCents);
    }

    return items;
  }

  useContent(userId: string, contentId: string): ContentUsagePayload {
    const content = this.creatorService.getContentById(contentId);
    if (!content) {
      throw new NotFoundError('Content not found');
    }

    const isCreator = content.creatorId === userId;
    const purchased = this.repo.findPurchasedRecord(userId, contentId);

    if (!isCreator && !purchased) {
      throw new ForbiddenError('Please purchase this content before using it');
    }

    const now = new Date().toISOString();
    this.repo.recordUsage(`use_${crypto.randomUUID().slice(0, 8)}`, userId, contentId, now, Boolean(purchased));
    eventBus.publish('content.used', { contentId, userId });

    const creatorNames = this.userService.getDisplayNamesMap([content.creatorId]);
    const updatedPurchase = purchased ? this.repo.findPurchasedRecord(userId, contentId) : null;

    return {
      contentId: content.id,
      title: content.title,
      description: content.description,
      contentType: content.contentType,
      category: content.category,
      fileSizeBytes: content.fileSizeBytes,
      placeholderSvgKey: content.placeholderSvgKey,
      creatorDisplayName: creatorNames.get(content.creatorId) ?? 'Creator',
      ownershipStatus: isCreator ? 'creator_owned' : 'purchased',
      currentPriceCents: content.priceCents,
      purchasePriceCents: updatedPurchase ? updatedPurchase.purchasePriceCents : null,
      currency: content.currency,
      currentStatus: content.status,
      useCount: updatedPurchase ? updatedPurchase.useCount : content.useCount + 1,
      lastUsedAt: now,
    };
  }

  getContentDetail(userId: string, contentId: string): ContentDetailDto {
    const detail = this.creatorService.getContentDetail(contentId);
    if (!detail) {
      throw new NotFoundError('Content not found');
    }

    const { content, priceHistory, forecast14d } = detail;
    const isCreator = content.creatorId === userId;
    const purchased = this.repo.findPurchasedRecord(userId, contentId);

    if (content.status !== 'listed' && !isCreator && !purchased) {
      throw new NotFoundError('Content is not currently listed');
    }

    let ownershipStatus: OwnershipStatus = 'available';
    if (isCreator) {
      ownershipStatus = 'creator_owned';
    } else if (purchased) {
      ownershipStatus = 'purchased';
    }

    const cartRows = this.repo.getCartRows(userId);
    const inCart = ownershipStatus === 'available' && cartRows.some((r) => r.content_id === content.id);
    const creatorNames = this.userService.getDisplayNamesMap([content.creatorId]);

    return {
      id: content.id,
      creatorId: content.creatorId,
      creatorDisplayName: creatorNames.get(content.creatorId) ?? 'Creator',
      title: content.title,
      description: content.description,
      contentType: content.contentType,
      category: content.category,
      fileSizeBytes: content.fileSizeBytes,
      placeholderSvgKey: content.placeholderSvgKey,
      priceCents: content.priceCents,
      suggestedPriceCents: content.suggestedPriceCents,
      currency: content.currency,
      isManualPrice: content.isManualPrice,
      status: content.status,
      listedAt: content.listedAt,
      purchaseCount: content.purchaseCount,
      useCount: content.useCount,
      ownershipStatus,
      inCart,
      pricingReason: content.pricingReason,
      pricingBreakdown: content.pricingBreakdown,
      createdAt: content.createdAt,
      updatedAt: content.updatedAt,
      priceHistory,
      forecast14d,
      purchasePriceCents: purchased ? purchased.purchasePriceCents : null,
      purchasedAt: purchased ? purchased.purchasedAt : null,
    };
  }
}
