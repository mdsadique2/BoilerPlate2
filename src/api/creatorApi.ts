import { apiRequest } from './apiClient.ts';
import type {
  ContentType,
  CreatorContentDto,
  ForecastResult,
  PriceEstimateResult,
  PricingBreakdownItem,
} from './types.ts';

export const creatorApi = {
  createDraft(payload: {
    title: string;
    description: string;
    contentType: ContentType;
    category: string;
    fileSizeBytes: number;
  }): Promise<{ content: CreatorContentDto }> {
    return apiRequest('/api/creator/contents/draft', {
      method: 'POST',
      body: payload,
    });
  },

  estimatePrice(payload: {
    contentType: ContentType;
    fileSizeBytes: number;
    category: string;
  }): Promise<{ estimate: PriceEstimateResult; defaultForecast: ForecastResult }> {
    return apiRequest('/api/creator/contents/price-estimate', {
      method: 'POST',
      body: payload,
    });
  },

  forecast(payload: {
    contentType: ContentType;
    fileSizeBytes: number;
    category: string;
    suggestedPriceCents: number;
    targetPriceCents: number;
    horizonDays: number;
  }): Promise<{ forecast: ForecastResult }> {
    return apiRequest('/api/creator/contents/forecast', {
      method: 'POST',
      body: payload,
    });
  },

  listContent(
    contentId: string,
    payload: {
      priceCents: number;
      suggestedPriceCents: number;
      pricingReason: string;
      pricingBreakdown: PricingBreakdownItem[];
    },
  ): Promise<{ content: CreatorContentDto }> {
    return apiRequest(`/api/creator/contents/${contentId}/list`, {
      method: 'POST',
      body: payload,
    });
  },

  getMyListings(): Promise<{ contents: CreatorContentDto[] }> {
    return apiRequest('/api/creator/contents/mine');
  },

  delistContent(contentId: string): Promise<{ content: CreatorContentDto }> {
    return apiRequest(`/api/creator/contents/${contentId}/delist`, {
      method: 'POST',
    });
  },

  updateContentPrice(contentId: string, priceCents: number): Promise<{ content: CreatorContentDto }> {
    return apiRequest(`/api/creator/contents/${contentId}/price`, {
      method: 'PATCH',
      body: { priceCents },
    });
  },
};
