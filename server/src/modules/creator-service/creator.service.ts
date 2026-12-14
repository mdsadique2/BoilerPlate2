import crypto from 'node:crypto';
import { ForbiddenError, NotFoundError, ValidationError } from '../../shared/errors.ts';
import { eventBus } from '../../shared/event-bus.ts';
import { CreatorRepository } from './creator.repository.ts';
import type {
  ContentType,
  CreateDraftInput,
  CreatorContentWithSignals,
  EstimatePriceInput,
  ForecastInput,
  ForecastResult,
  ListContentInput,
  PriceEstimateResult,
  PriceHistoryEntry,
} from './creator.types.ts';
import { forecastEngine } from './forecast.engine.ts';
import { pricingEngine } from './pricing.engine.ts';

const VALID_CONTENT_TYPES: ContentType[] = ['video', 'audio', 'image', 'pdf'];

const PLACEHOLDER_SVG_BY_TYPE: Record<ContentType, string> = {
  video: 'placeholder-video-svg',
  audio: 'placeholder-audio-svg',
  image: 'placeholder-image-svg',
  pdf: 'placeholder-pdf-svg',
};

function assertValidContentType(contentType: string): asserts contentType is ContentType {
  if (!VALID_CONTENT_TYPES.includes(contentType as ContentType)) {
    throw new ValidationError('Content type must be one of: video, audio, image, pdf');
  }
}

export class CreatorService {
  private readonly repo: CreatorRepository;

  constructor(repo: CreatorRepository) {
    this.repo = repo;
    this.registerDomainEventHandlers();
  }

  private registerDomainEventHandlers(): void {
    eventBus.subscribe('content.purchased', (payload) => {
      this.repo.incrementPurchaseSignal(payload.contentId, new Date().toISOString());
    });

    eventBus.subscribe('content.used', (payload) => {
      this.repo.incrementUseSignal(payload.contentId, new Date().toISOString());
    });
  }

  createDraft(creatorId: string, input: CreateDraftInput): CreatorContentWithSignals {
    const title = input.title?.trim();
    const description = input.description?.trim();
    const category = input.category?.trim() || 'General';
    const fileSizeBytes = Number(input.fileSizeBytes);

    if (!title || title.length < 2) {
      throw new ValidationError('Content title must be at least 2 characters');
    }
    if (!description || description.length < 5) {
      throw new ValidationError('Content description must be at least 5 characters');
    }
    assertValidContentType(input.contentType);
    if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0) {
      throw new ValidationError('File size must be a positive number of bytes');
    }

    const now = new Date().toISOString();
    const created = this.repo.create({
      id: `cnt_${crypto.randomUUID().slice(0, 8)}`,
      creatorId,
      title,
      description,
      contentType: input.contentType,
      category,
      fileSizeBytes: Math.round(fileSizeBytes),
      placeholderSvgKey: PLACEHOLDER_SVG_BY_TYPE[input.contentType],
      suggestedPriceCents: 0,
      priceCents: 0,
      currency: 'USD',
      isManualPrice: false,
      pricingReason: '',
      pricingBreakdown: [],
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      listedAt: null,
      delistedAt: null,
    });

    return {
      ...created,
      purchaseCount: 0,
      useCount: 0,
    };
  }

  estimatePrice(input: EstimatePriceInput): {
    estimate: PriceEstimateResult;
    defaultForecast: ForecastResult;
  } {
    assertValidContentType(input.contentType);
    const fileSizeBytes = Number(input.fileSizeBytes);
    if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0) {
      throw new ValidationError('File size must be greater than zero');
    }
    const category = input.category?.trim() || 'General';
    const benchmarks = this.repo.getBenchmarks(input.contentType, category);

    const estimate = pricingEngine.estimate({
      contentType: input.contentType,
      fileSizeBytes,
      category,
      benchmarks,
    });

    const defaultForecast = forecastEngine.project({
      contentType: input.contentType,
      fileSizeBytes,
      suggestedPriceCents: estimate.suggestedPriceCents,
      targetPriceCents: estimate.suggestedPriceCents,
      horizonDays: 14,
      benchmarks,
    });

    return { estimate, defaultForecast };
  }

  forecast(input: ForecastInput): ForecastResult {
    assertValidContentType(input.contentType);
    const fileSizeBytes = Number(input.fileSizeBytes);
    if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0) {
      throw new ValidationError('File size must be greater than zero');
    }
    const suggestedPriceCents = Number(input.suggestedPriceCents);
    const targetPriceCents = Number(input.targetPriceCents);
    if (!Number.isFinite(suggestedPriceCents) || suggestedPriceCents < 100) {
      throw new ValidationError('Suggested price must be at least $1.00');
    }
    if (!Number.isFinite(targetPriceCents) || targetPriceCents < 100) {
      throw new ValidationError('Price must be at least $1.00');
    }

    const category = input.category?.trim() || 'General';
    const benchmarks = this.repo.getBenchmarks(input.contentType, category);

    return forecastEngine.project({
      contentType: input.contentType,
      fileSizeBytes,
      suggestedPriceCents,
      targetPriceCents,
      horizonDays: input.horizonDays ?? 14,
      benchmarks,
    });
  }

  listContent(creatorId: string, contentId: string, input: ListContentInput): CreatorContentWithSignals {
    const existing = this.repo.findById(contentId);
    if (!existing) {
      throw new NotFoundError('Content draft not found');
    }
    if (existing.creatorId !== creatorId) {
      throw new ForbiddenError('You can only list your own content');
    }

    const priceCents = Math.round(Number(input.priceCents));
    const suggestedPriceCents = Math.round(Number(input.suggestedPriceCents));
    if (!Number.isFinite(priceCents) || priceCents < 100) {
      throw new ValidationError('Listing price must be at least $1.00 USD');
    }

    const now = new Date().toISOString();
    const isManualPrice = priceCents !== suggestedPriceCents;

    this.repo.updateListing({
      id: contentId,
      suggestedPriceCents,
      priceCents,
      isManualPrice,
      pricingReason: input.pricingReason?.trim() || 'Priced by system metadata engine',
      pricingBreakdown: Array.isArray(input.pricingBreakdown) ? input.pricingBreakdown : [],
      status: 'listed',
      listedAt: now,
      updatedAt: now,
    });

    this.repo.addPriceHistory({
      id: `ph_${crypto.randomUUID().slice(0, 10)}`,
      contentId,
      priceCents,
      suggestedPriceCents,
      currency: existing.currency,
      isManualPrice,
      reason: isManualPrice ? 'Listed with creator manual price' : 'Listed at system suggested price',
      recordedAt: now,
    });

    eventBus.publish('content.listed', {
      contentId,
      creatorId,
      contentType: existing.contentType,
      priceCents,
    });

    const updated = this.repo.findById(contentId);
    if (!updated) throw new NotFoundError('Content not found after listing');
    return updated;
  }

  getMyListings(creatorId: string): CreatorContentWithSignals[] {
    return this.repo.findByCreator(creatorId);
  }

  delistContent(creatorId: string, contentId: string): CreatorContentWithSignals {
    const existing = this.repo.findById(contentId);
    if (!existing) {
      throw new NotFoundError('Content not found');
    }
    if (existing.creatorId !== creatorId) {
      throw new ForbiddenError('You can only delist your own content');
    }
    if (existing.status === 'delisted') {
      return existing;
    }

    this.repo.markDelisted(contentId, new Date().toISOString());
    eventBus.publish('content.delisted', { contentId, creatorId });

    const updated = this.repo.findById(contentId);
    if (!updated) throw new NotFoundError('Content not found after delisting');
    return updated;
  }

  updateContentPrice(creatorId: string, contentId: string, newPriceCents: number): CreatorContentWithSignals {
    const existing = this.repo.findById(contentId);
    if (!existing) {
      throw new NotFoundError('Content not found');
    }
    if (existing.creatorId !== creatorId) {
      throw new ForbiddenError('You can only update pricing on your own content');
    }

    const priceCents = Math.round(Number(newPriceCents));
    if (!Number.isFinite(priceCents) || priceCents < 100) {
      throw new ValidationError('Price must be at least $1.00 USD');
    }

    const benchmarks = this.repo.getBenchmarks(existing.contentType, existing.category);
    const estimate = pricingEngine.estimate({
      contentType: existing.contentType,
      fileSizeBytes: existing.fileSizeBytes,
      category: existing.category,
      benchmarks,
    });

    const now = new Date().toISOString();
    const isManualPrice = priceCents !== estimate.suggestedPriceCents;

    this.repo.updatePrice({
      id: contentId,
      suggestedPriceCents: estimate.suggestedPriceCents,
      priceCents,
      isManualPrice,
      pricingReason: estimate.summaryReason,
      pricingBreakdown: estimate.breakdown,
      updatedAt: now,
    });

    this.repo.addPriceHistory({
      id: `ph_${crypto.randomUUID().slice(0, 10)}`,
      contentId,
      priceCents,
      suggestedPriceCents: estimate.suggestedPriceCents,
      currency: existing.currency,
      isManualPrice,
      reason: isManualPrice ? 'Creator updated price manually' : 'Updated to system suggested price',
      recordedAt: now,
    });

    const updated = this.repo.findById(contentId);
    if (!updated) throw new NotFoundError('Content not found after price update');
    return updated;
  }

  getContentDetail(contentId: string): {
    content: CreatorContentWithSignals;
    priceHistory: PriceHistoryEntry[];
    forecast14d: ForecastResult;
  } | null {
    const content = this.repo.findById(contentId);
    if (!content) return null;

    const priceHistory = this.repo.getPriceHistory(contentId);
    const benchmarks = this.repo.getBenchmarks(content.contentType, content.category);
    const forecast14d = forecastEngine.project({
      contentType: content.contentType,
      fileSizeBytes: content.fileSizeBytes,
      suggestedPriceCents: Math.max(100, content.suggestedPriceCents || content.priceCents),
      targetPriceCents: Math.max(100, content.priceCents || content.suggestedPriceCents),
      horizonDays: 14,
      benchmarks,
    });

    return { content, priceHistory, forecast14d };
  }

  // ---- Internal Cross-Service Read Contracts (used by buyer-service) ----

  listActiveCatalog(filters?: {
    search?: string;
    contentType?: ContentType | 'all';
    category?: string;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  }): CreatorContentWithSignals[] {
    return this.repo.findListed(filters);
  }

  getContentById(contentId: string): CreatorContentWithSignals | null {
    return this.repo.findById(contentId);
  }

  getContentsByIds(contentIds: string[]): CreatorContentWithSignals[] {
    return this.repo.findByIds(contentIds);
  }
}
