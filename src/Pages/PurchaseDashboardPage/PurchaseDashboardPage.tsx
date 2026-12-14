import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { EmptyState } from '../../components/EmptyState/EmptyState.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { ViewToggle } from '../../components/ViewToggle/ViewToggle.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { CartCheckoutModal } from '../../Composites/CartCheckoutModal/CartCheckoutModal.tsx';
import { ContentCard } from '../../Composites/ContentCard/ContentCard.tsx';
import { SearchFilterBar } from '../../Composites/SearchFilterBar/SearchFilterBar.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useAuth } from '../../state/AuthContext.tsx';
import { PURCHASE_DASHBOARD_STRINGS } from './PurchaseDashboardPage.strings.ts';
import styles from './PurchaseDashboardPage.module.css';
import { usePurchaseDashboardPage } from './PurchaseDashboardPageHook.ts';

export function PurchaseDashboardPage() {
  const { cartItems } = useAuth();
  const { selectStrings, tShared, formatUsd } = useI18n();
  const strings = selectStrings(PURCHASE_DASHBOARD_STRINGS);
  const vm = usePurchaseDashboardPage();

  return (
    <AppShell onPurchaseCompleted={vm.loadCatalog}>
      <div className={styles.page}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>{strings.pageTitle}</h1>
            <p className={styles.subtitle}>{strings.pageSubtitle}</p>
          </div>
          <div className={styles.headerActions}>
            <ViewToggle
              value={vm.viewMode}
              ariaLabel={tShared('viewModeLabel')}
              gridLabel={tShared('viewGrid')}
              listLabel={tShared('viewList')}
              onChange={vm.setViewMode}
            />
            {cartItems.length > 0 ? (
              <Button variant="primary" onClick={vm.openCartModal}>
                {strings.openCartBtn} ({cartItems.length})
              </Button>
            ) : null}
          </div>
        </header>

        <SearchFilterBar
          idPrefix="dashboard"
          values={vm.filters}
          categories={vm.categories}
          includePopularSort
          onChange={vm.setFilters}
        />

        {vm.error ? (
          <div className={styles.errorBox} role="alert">
            {vm.error}
          </div>
        ) : null}

        {vm.loading ? (
          <Spinner size="lg" label={tShared('loadingText')} centered />
        ) : vm.items.length === 0 ? (
          <EmptyState title={strings.emptyTitle} description={strings.emptyDescription} />
        ) : (
          <section
            className={vm.viewMode === 'list' ? styles.list : styles.grid}
            aria-label={strings.pageTitle}
          >
            {vm.items.map((item) => (
              <ContentCard
                key={item.id}
                layout={vm.viewMode}
                detailHref={`/content/${item.id}`}
                title={item.title}
                description={item.description}
                contentType={item.contentType}
                category={item.category}
                fileSizeBytes={item.fileSizeBytes}
                creatorDisplayName={item.creatorDisplayName}
                priceDisplay={formatUsd(item.priceCents)}
                priceSubtext={
                  item.isManualPrice
                    ? `${tShared('suggestedWasPrefix')} ${formatUsd(item.suggestedPriceCents)}`
                    : undefined
                }
                badges={
                  <>
                    {item.ownershipStatus === 'purchased' ? (
                      <Badge tone="success">{tShared('badgePurchased')}</Badge>
                    ) : null}
                    {item.ownershipStatus === 'creator_owned' ? (
                      <Badge tone="creator">{tShared('badgeYourListing')}</Badge>
                    ) : null}
                    {item.isManualPrice ? (
                      <Badge tone="warning">{tShared('badgeManualPrice')}</Badge>
                    ) : null}
                  </>
                }
                extraMeta={
                  <span>
                    {tShared('purchasesLabel')}: <strong>{item.purchaseCount}</strong>
                  </span>
                }
                actions={
                  <>
                    <Button variant="ghost" size="sm" onClick={() => vm.goToDetail(item.id)}>
                      {tShared('actionDetails')}
                    </Button>
                    {item.ownershipStatus === 'purchased' || item.ownershipStatus === 'creator_owned' ? (
                      <Button variant="success" size="sm" onClick={() => vm.goToViewer(item.id)}>
                        {tShared('actionUseIt')}
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={item.inCart}
                          loading={vm.busyId === item.id}
                          onClick={() => vm.handleAddToCart(item.id)}
                        >
                          {item.inCart ? tShared('actionInCart') : tShared('actionAddToCart')}
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => vm.handleBuyNow(item)}
                        >
                          {tShared('actionBuyNow')}
                        </Button>
                      </>
                    )}
                  </>
                }
              />
            ))}
          </section>
        )}
      </div>

      <CartCheckoutModal
        open={vm.checkoutOpen}
        directItems={vm.directCheckoutItems}
        onClose={() => vm.setCheckoutOpen(false)}
        onCheckoutSuccess={() => {
          void vm.loadCatalog();
        }}
      />
    </AppShell>
  );
}
