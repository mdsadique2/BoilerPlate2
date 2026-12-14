import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { buyerApi } from '../../api/buyerApi.ts';
import { creatorApi } from '../../api/creatorApi.ts';
import type { CartItemDto, ContentDetailDto } from '../../api/types.ts';
import { useAuth } from '../../state/AuthContext.tsx';

export function useContentDetailPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const { setCartItems } = useAuth();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<ContentDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [updatingPrice, setUpdatingPrice] = useState(false);
  const [priceUpdated, setPriceUpdated] = useState(false);
  const [newPriceUsd, setNewPriceUsd] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [directCheckoutItems, setDirectCheckoutItems] = useState<CartItemDto[] | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!contentId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await buyerApi.getContentDetail(contentId);
      setDetail(res.detail);
      setNewPriceUsd((res.detail.priceCents / 100).toFixed(2));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to load listing details');
    } finally {
      setLoading(false);
    }
  }, [contentId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleAddToCart = async () => {
    if (!detail) return;
    setAddingToCart(true);
    setError(null);
    try {
      const res = await buyerApi.addToCart(detail.id);
      setCartItems(res.items);
      setDetail((prev) => (prev ? { ...prev, inCart: true } : prev));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    if (!detail) return;
    setDirectCheckoutItems([
      {
        contentId: detail.id,
        title: detail.title,
        contentType: detail.contentType,
        category: detail.category,
        fileSizeBytes: detail.fileSizeBytes,
        placeholderSvgKey: detail.placeholderSvgKey,
        creatorDisplayName: detail.creatorDisplayName,
        priceCents: detail.priceCents,
        currency: detail.currency,
        addedAt: new Date().toISOString(),
      },
    ]);
    setCheckoutOpen(true);
  };

  const handleUpdatePrice = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    const cents = Math.round((Number(newPriceUsd) || 0) * 100);
    if (cents < 100) {
      setError('Price must be at least $1.00 USD');
      return;
    }

    setUpdatingPrice(true);
    setPriceUpdated(false);
    setError(null);
    try {
      await creatorApi.updateContentPrice(detail.id, cents);
      await loadDetail();
      setPriceUpdated(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to update price');
    } finally {
      setUpdatingPrice(false);
    }
  };

  return {
    detail,
    loading,
    addingToCart,
    updatingPrice,
    priceUpdated,
    newPriceUsd,
    setNewPriceUsd,
    checkoutOpen,
    setCheckoutOpen,
    directCheckoutItems,
    error,
    loadDetail,
    handleAddToCart,
    handleBuyNow,
    handleUpdatePrice,
    goToMarketplace: () => navigate('/dashboard'),
    goToListings: () => navigate('/creator/listings'),
    goToViewer: () => detail && navigate(`/use/${detail.id}`),
  };
}
