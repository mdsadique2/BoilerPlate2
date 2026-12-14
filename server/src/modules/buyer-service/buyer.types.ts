import type { SupportedCurrency } from '../../shared/currency.service.ts';
import type {
  ContentStatus,
  ContentType,
  ForecastResult,
  PriceHistoryEntry,
  PricingBreakdownItem,
} from '../creator-service/creator.types.ts';

export type OwnershipStatus = 'creator_owned' | 'purchased' | 'available';

export interface CatalogItemDto {
  id: string;
  creatorId: string;
  creatorDisplayName: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  placeholderSvgKey: string;
  priceCents: number;
  suggestedPriceCents: number;
  currency: SupportedCurrency;
  isManualPrice: boolean;
  status: ContentStatus;
  listedAt: string | null;
  purchaseCount: number;
  useCount: number;
  ownershipStatus: OwnershipStatus;
  inCart: boolean;
}

export interface CartItemDto {
  contentId: string;
  title: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  placeholderSvgKey: string;
  creatorDisplayName: string;
  priceCents: number;
  currency: SupportedCurrency;
  addedAt: string;
}

export interface PurchasedLibraryRecord {
  id: string;
  buyerId: string;
  contentId: string;
  orderId: string;
  purchasePriceCents: number;
  currency: SupportedCurrency;
  purchasedAt: string;
  lastUsedAt: string | null;
  useCount: number;
}

export interface PurchasedLibraryItemDto {
  contentId: string;
  orderId: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  placeholderSvgKey: string;
  creatorId: string;
  creatorDisplayName: string;
  purchasePriceCents: number;
  currentPriceCents: number;
  currency: SupportedCurrency;
  currentStatus: ContentStatus;
  purchasedAt: string;
  lastUsedAt: string | null;
  useCount: number;
}

export interface ContentUsagePayload {
  contentId: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  placeholderSvgKey: string;
  creatorDisplayName: string;
  ownershipStatus: Exclude<OwnershipStatus, 'available'>;
  currentPriceCents: number;
  purchasePriceCents: number | null;
  currency: SupportedCurrency;
  currentStatus: ContentStatus;
  useCount: number;
  lastUsedAt: string;
}

export interface ContentDetailDto extends CatalogItemDto {
  pricingReason: string;
  pricingBreakdown: PricingBreakdownItem[];
  createdAt: string;
  updatedAt: string;
  priceHistory: PriceHistoryEntry[];
  forecast14d: ForecastResult;
  purchasePriceCents: number | null;
  purchasedAt: string | null;
}
