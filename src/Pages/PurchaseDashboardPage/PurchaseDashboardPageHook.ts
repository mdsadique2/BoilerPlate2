import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { buyerApi } from '../../api/buyerApi.ts';
import type { CartItemDto, CatalogItemDto } from '../../api/types.ts';
import type { ViewMode } from '../../components/ViewToggle/ViewToggle.tsx';
import type { FilterValues } from '../../Composites/SearchFilterBar/SearchFilterBar.tsx';
import { useAuth } from '../../state/AuthContext.tsx';

export function usePurchaseDashboardPage() {
  const { setCartItems } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<CatalogItemDto[]>([]);
  const [filters, setFilters] = useState<FilterValues>({
    search: '',
    contentType: 'all',
    category: 'all',
    sort: 'newest',
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [directCheckoutItems, setDirectCheckoutItems] = useState<CartItemDto[] | undefined>(undefined);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await buyerApi.getCatalog(filters);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load marketplace catalog');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCatalog();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadCatalog]);

  const categories = useMemo(() => {
    const base = new Set(['Design', 'Engineering', 'Marketing', 'Education', 'Music & SFX']);
    for (const item of items) base.add(item.category);
    return Array.from(base);
  }, [items]);

  const handleAddToCart = async (contentId: string) => {
    setBusyId(contentId);
    setError(null);
    try {
      const res = await buyerApi.addToCart(contentId);
      setCartItems(res.items);
      setItems((prev) =>
        prev.map((item) => (item.id === contentId ? { ...item, inCart: true } : item)),
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to add to cart');
    } finally {
      setBusyId(null);
    }
  };

  const handleBuyNow = (item: CatalogItemDto) => {
    setDirectCheckoutItems([
      {
        contentId: item.id,
        title: item.title,
        contentType: item.contentType,
        category: item.category,
        fileSizeBytes: item.fileSizeBytes,
        placeholderSvgKey: item.placeholderSvgKey,
        creatorDisplayName: item.creatorDisplayName,
        priceCents: item.priceCents,
        currency: item.currency,
        addedAt: new Date().toISOString(),
      },
    ]);
    setCheckoutOpen(true);
  };

  const openCartModal = () => {
    setDirectCheckoutItems(undefined);
    setCheckoutOpen(true);
  };

  return {
    items,
    filters,
    setFilters,
    categories,
    loading,
    busyId,
    error,
    checkoutOpen,
    setCheckoutOpen,
    directCheckoutItems,
    viewMode,
    setViewMode,
    loadCatalog,
    handleAddToCart,
    handleBuyNow,
    openCartModal,
    goToDetail: (contentId: string) => navigate(`/content/${contentId}`),
    goToViewer: (contentId: string) => navigate(`/use/${contentId}`),
  };
}
