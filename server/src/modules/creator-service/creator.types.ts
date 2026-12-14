import type { SupportedCurrency } from '../../shared/currency.service.ts';

export type ContentType = 'video' | 'audio' | 'image' | 'pdf';
export type ContentStatus = 'draft' | 'listed' | 'delisted';

export interface PricingBreakdownItem {
  factorKey: string;
  label: string;
  adjustmentCents: number;
  explanation: string;
}

export interface PriceEstimateResult {
  suggestedPriceCents: number;
  currency: SupportedCurrency;
  breakdown: PricingBreakdownItem[];
  summaryReason: string;
  comparableListingsCount: number;
  avgCategoryPriceCents: number;
}

export interface ForecastPoint {
  day: number;
  dateLabel: string;
  projectedViews: number;
  projectedPurchases: number;
  projectedRevenueCents: number;
  cumulativeRevenueCents: number;
}

export interface ForecastResult {
  horizonDays: number;
  suggestedPriceCents: number;
  targetPriceCents: number;
  currency: SupportedCurrency;
  isManualPrice: boolean;
  projectedViews: number;
  projectedPurchases: number;
  projectedRevenueCents: number;
  projectedConversionRate: number;
  elasticitySummary: string;
  points: ForecastPoint[];
}

export interface CreatorContentRecord {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  placeholderSvgKey: string;
  suggestedPriceCents: number;
  priceCents: number;
  currency: SupportedCurrency;
  isManualPrice: boolean;
  pricingReason: string;
  pricingBreakdown: PricingBreakdownItem[];
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  listedAt: string | null;
  delistedAt: string | null;
}

export interface ContentMarketSignal {
  contentId: string;
  purchaseCount: number;
  useCount: number;
  lastSignalAt: string | null;
}

export interface CreatorContentWithSignals extends CreatorContentRecord {
  purchaseCount: number;
  useCount: number;
}

export interface CatalogBenchmark {
  listedCountForType: number;
  avgPriceForTypeCents: number;
  totalPurchasesForType: number;
  totalUsesForType: number;
  listedCountForCategory: number;
  avgPriceForCategoryCents: number;
}

export interface CreateDraftInput {
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
}

export interface EstimatePriceInput {
  contentType: ContentType;
  fileSizeBytes: number;
  category?: string;
}

export interface ForecastInput {
  contentType: ContentType;
  fileSizeBytes: number;
  category?: string;
  suggestedPriceCents: number;
  targetPriceCents: number;
  horizonDays?: number;
}

export interface ListContentInput {
  priceCents: number;
  suggestedPriceCents: number;
  pricingReason: string;
  pricingBreakdown: PricingBreakdownItem[];
}

export interface PriceHistoryEntry {
  id: string;
  contentId: string;
  priceCents: number;
  suggestedPriceCents: number;
  currency: SupportedCurrency;
  isManualPrice: boolean;
  reason: string;
  recordedAt: string;
}

