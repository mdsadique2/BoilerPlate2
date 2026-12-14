import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { creatorApi } from '../../api/creatorApi.ts';
import type { CreatorContentDto } from '../../api/types.ts';

export function useCreatorListingsPage() {
  const navigate = useNavigate();
  const [contents, setContents] = useState<CreatorContentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await creatorApi.getMyListings();
      setContents(res.contents);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load creator listings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const handleDelist = async (contentId: string) => {
    setBusyId(contentId);
    setError(null);
    try {
      const res = await creatorApi.delistContent(contentId);
      setContents((prev) => prev.map((item) => (item.id === contentId ? res.content : item)));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delist content');
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = contents.filter((c) => c.status === 'listed').length;
  const totalPurchases = contents.reduce((sum, c) => sum + c.purchaseCount, 0);
  const totalUses = contents.reduce((sum, c) => sum + c.useCount, 0);

  return {
    contents,
    loading,
    busyId,
    error,
    activeCount,
    totalPurchases,
    totalUses,
    handleDelist,
    goToStudio: () => navigate('/creator/studio'),
    goToDetail: (contentId: string) => navigate(`/content/${contentId}`),
    goToViewer: (contentId: string) => navigate(`/use/${contentId}`),
  };
}
