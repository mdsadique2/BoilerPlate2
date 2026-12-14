import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { buyerApi } from '../../api/buyerApi.ts';
import type { CartItemDto } from '../../api/types.ts';
import { Button } from '../../components/Button/Button.tsx';
import { Modal } from '../../components/Modal/Modal.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useAuth } from '../../state/AuthContext.tsx';
import styles from './CartCheckoutModal.module.css';

interface CartCheckoutModalProps {
  open: boolean;
  directItems?: CartItemDto[];
  onClose: () => void;
  onCheckoutSuccess: () => void;
}

export function CartCheckoutModal({
  open,
  directItems,
  onClose,
  onCheckoutSuccess,
}: CartCheckoutModalProps) {
  const { cartItems, setCartItems, refreshCart } = useAuth();
  const { tShared, formatUsd, formatBytes } = useI18n();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  const itemsToDisplay = directItems ?? cartItems;
  const totalCents = itemsToDisplay.reduce((sum, item) => sum + item.priceCents, 0);

  const handleRemove = async (contentId: string) => {
    if (directItems) return;
    setRemovingId(contentId);
    try {
      const res = await buyerApi.removeFromCart(contentId);
      setCartItems(res.items);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to remove item');
    } finally {
      setRemovingId(null);
    }
  };

  const handleCheckout = async () => {
    if (itemsToDisplay.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await buyerApi.checkout(
        directItems ? directItems.map((i) => i.contentId) : undefined,
      );
      await refreshCart(true);
      setCompletedOrderId(res.order.id);
      onCheckoutSuccess();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setCompletedOrderId(null);
    setError(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      title={directItems ? tShared('checkoutTitle') : tShared('cartTitle')}
      closeLabel={tShared('actionClose')}
      onClose={handleClose}
      footer={
        completedOrderId ? (
          <>
            <Button variant="secondary" onClick={handleClose}>
              {tShared('actionClose')}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                handleClose();
                navigate('/library');
              }}
            >
              {tShared('navLibrary')}
            </Button>
          </>
        ) : itemsToDisplay.length > 0 ? (
          <>
            <Button variant="secondary" disabled={submitting} onClick={handleClose}>
              {tShared('actionCancel')}
            </Button>
            <Button variant="success" loading={submitting} onClick={handleCheckout}>
              {submitting ? tShared('checkoutProcessing') : tShared('checkoutConfirmBtn')}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={handleClose}>
            {tShared('actionClose')}
          </Button>
        )
      }
    >
      {completedOrderId ? (
        <div className={styles.successBox} role="status">
          <strong>{tShared('checkoutSuccessTitle')}</strong>
          <span>{tShared('checkoutSuccessBody')}</span>
          <small>Order ID: {completedOrderId}</small>
        </div>
      ) : itemsToDisplay.length === 0 ? (
        <p className={styles.subtitle}>{tShared('cartEmpty')}</p>
      ) : (
        <>
          <p className={styles.subtitle}>{tShared('checkoutSubtitle')}</p>
          <div className={styles.list}>
            {itemsToDisplay.map((item) => (
              <div key={item.contentId} className={styles.item}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.itemMeta}>
                    {item.contentType.toUpperCase()} · {item.category} · {formatBytes(item.fileSizeBytes)} ·{' '}
                    {item.creatorDisplayName}
                  </span>
                </div>
                <div className={styles.itemRight}>
                  <span className={styles.itemPrice}>{formatUsd(item.priceCents)}</span>
                  {!directItems ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={submitting}
                      loading={removingId === item.contentId}
                      onClick={() => handleRemove(item.contentId)}
                    >
                      {tShared('actionRemove')}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          <div className={styles.totalRow}>
            <span>{tShared('checkoutTotal')}</span>
            <span>{formatUsd(totalCents)}</span>
          </div>
          {submitting ? (
            <div className={styles.processingBanner} role="status" aria-live="polite">
              <Spinner size="sm" />
              <span>{tShared('checkoutProcessing')}</span>
            </div>
          ) : null}
          {error ? (
            <div className={styles.errorBox} role="alert">
              {error}
            </div>
          ) : null}
        </>
      )}
    </Modal>
  );
}
