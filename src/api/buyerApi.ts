import { apiRequest } from './apiClient.ts';
import type {
  CartItemDto,
  CatalogItemDto,
  ContentDetailDto,
  ContentType,
  ContentUsagePayload,
  PaymentOrderDto,
  PurchasedLibraryItemDto,
} from './types.ts';

export const buyerApi = {
  getCatalog(filters?: {
    search?: string;
    contentType?: ContentType | 'all';
    category?: string;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  }): Promise<{ items: CatalogItemDto[] }> {
    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.contentType && filters.contentType !== 'all') {
      params.set('contentType', filters.contentType);
    }
    if (filters?.category && filters.category !== 'all') {
      params.set('category', filters.category);
    }
    if (filters?.sort) params.set('sort', filters.sort);

    const qs = params.toString();
    return apiRequest(`/api/buyer/catalog${qs ? `?${qs}` : ''}`);
  },

  getContentDetail(contentId: string): Promise<{ detail: ContentDetailDto }> {
    return apiRequest(`/api/buyer/catalog/${contentId}`);
  },

  getCart(minDelayMs?: number): Promise<{ items: CartItemDto[] }> {
    return apiRequest('/api/buyer/cart', { minDelayMs });
  },

  addToCart(contentId: string): Promise<{ items: CartItemDto[] }> {
    return apiRequest('/api/buyer/cart', {
      method: 'POST',
      body: { contentId },
    });
  },

  removeFromCart(contentId: string): Promise<{ items: CartItemDto[] }> {
    return apiRequest(`/api/buyer/cart/${contentId}`, {
      method: 'DELETE',
    });
  },

  checkout(contentIds?: string[]): Promise<{ order: PaymentOrderDto }> {
    return apiRequest('/api/buyer/checkout', {
      method: 'POST',
      body: { contentIds },
    });
  },

  getLibrary(filters?: {
    search?: string;
    contentType?: ContentType | 'all';
    category?: string;
    sort?: 'newest' | 'price_asc' | 'price_desc';
  }): Promise<{ items: PurchasedLibraryItemDto[] }> {
    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.contentType && filters.contentType !== 'all') {
      params.set('contentType', filters.contentType);
    }
    if (filters?.category && filters.category !== 'all') {
      params.set('category', filters.category);
    }
    if (filters?.sort) params.set('sort', filters.sort);

    const qs = params.toString();
    return apiRequest(`/api/buyer/library${qs ? `?${qs}` : ''}`);
  },

  useContent(contentId: string): Promise<{ content: ContentUsagePayload }> {
    return apiRequest(`/api/buyer/use/${contentId}`, {
      method: 'POST',
    });
  },
};
