import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { buyerApi } from '../../api/buyerApi.ts';
import type { PurchasedLibraryItemDto } from '../../api/types.ts';
import type { ViewMode } from '../../components/ViewToggle/ViewToggle.tsx';
import type { FilterValues } from '../../Composites/SearchFilterBar/SearchFilterBar.tsx';

export function useUserLibraryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<PurchasedLibraryItemDto[]>([]);
  const [filters, setFilters] = useState<FilterValues>({
    search: '',
    contentType: 'all',
    category: 'all',
    sort: 'newest',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sortParam =
        filters.sort === 'popular' ? 'newest' : filters.sort;
      const res = await buyerApi.getLibrary({
        search: filters.search,
        contentType: filters.contentType,
        category: filters.category,
        sort: sortParam,
      });
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load your library');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLibrary();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadLibrary]);

  const categories = useMemo(() => {
    const base = new Set(['Design', 'Engineering', 'Marketing', 'Education', 'Music & SFX']);
    for (const item of items) base.add(item.category);
    return Array.from(base);
  }, [items]);

  return {
    items,
    filters,
    setFilters,
    categories,
    loading,
    error,
    viewMode,
    setViewMode,
    loadLibrary,
    goToDashboard: () => navigate('/dashboard'),
    goToDetail: (contentId: string) => navigate(`/content/${contentId}`),
    goToViewer: (contentId: string) => navigate(`/use/${contentId}`),
  };
}
