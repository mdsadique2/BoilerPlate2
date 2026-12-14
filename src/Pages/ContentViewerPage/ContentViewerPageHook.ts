import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { buyerApi } from '../../api/buyerApi.ts';
import type { ContentUsagePayload } from '../../api/types.ts';

export function useContentViewerPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const navigate = useNavigate();

  const [content, setContent] = useState<ContentUsagePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const triggerUse = useCallback(async () => {
    if (!contentId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await buyerApi.useContent(contentId);
      setContent(res.content);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to access content');
    } finally {
      setLoading(false);
    }
  }, [contentId]);

  useEffect(() => {
    void triggerUse();
  }, [triggerUse]);

  return {
    content,
    loading,
    error,
    triggerUse,
    goBackToDashboard: () => navigate('/dashboard'),
    goToLibrary: () => navigate('/library'),
  };
}
