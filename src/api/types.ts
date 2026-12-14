export type ContentType = 'video' | 'audio' | 'image' | 'pdf';
export type ContentStatus = 'draft' | 'listed' | 'delisted';
export type OwnershipStatus = 'creator_owned' | 'purchased' | 'available';
export type ProfileMode = 'creator' | 'buyer';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  preferredLocale: 'en' | 'ar';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface PricingBreakdownItem {
  factorKey: string;
  label: string;
  adjustmentCents: number;
  explanation: string;
}

export interface PriceEstimateResult {
  suggestedPriceCents: number;
  currency: 'USD';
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
  currency: 'USD';
  isManualPrice: boolean;
  projectedViews: number;
  projectedPurchases: number;
  projectedRevenueCents: number;
  projectedConversionRate: number;
  elasticitySummary: string;
  points: ForecastPoint[];
}

export interface CreatorContentDto {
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
  currency: 'USD';
  isManualPrice: boolean;
  pricingReason: string;
  pricingBreakdown: PricingBreakdownItem[];
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  listedAt: string | null;
  delistedAt: string | null;
  purchaseCount: number;
  useCount: number;
}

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
  currency: 'USD';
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
  currency: 'USD';
  addedAt: string;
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
  currency: 'USD';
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
  ownershipStatus: 'creator_owned' | 'purchased';
  currentPriceCents: number;
  purchasePriceCents: number | null;
  currency: 'USD';
  currentStatus: ContentStatus;
  useCount: number;
  lastUsedAt: string;
}

export interface PaymentOrderDto {
  id: string;
  buyerId: string;
  totalAmountCents: number;
  currency: 'USD';
  status: 'succeeded' | 'failed';
  createdAt: string;
}

export interface PriceHistoryEntry {
  id: string;
  contentId: string;
  priceCents: number;
  suggestedPriceCents: number;
  currency: 'USD';
  isManualPrice: boolean;
  reason: string;
  recordedAt: string;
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
