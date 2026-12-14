import type { ContentType } from '../../api/types.ts';
import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ForecastChart } from '../../components/ForecastChart/ForecastChart.tsx';
import { TextInput } from '../../components/Input/TextInput.tsx';
import { PlaceholderMediaSvg } from '../../components/PlaceholderMediaSvg/PlaceholderMediaSvg.tsx';
import { PriceHistoryChart } from '../../components/PriceHistoryChart/PriceHistoryChart.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { CartCheckoutModal } from '../../Composites/CartCheckoutModal/CartCheckoutModal.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { CONTENT_DETAIL_STRINGS } from './ContentDetailPage.strings.ts';
import styles from './ContentDetailPage.module.css';
import { useContentDetailPage } from './ContentDetailPageHook.ts';

export function ContentDetailPage() {
  const { selectStrings, tShared, formatUsd, formatBytes } = useI18n();
  const strings = selectStrings(CONTENT_DETAIL_STRINGS);
  const vm = useContentDetailPage();

  const typeLabelMap: Record<ContentType, string> = {
    video: tShared('typeVideo'),
    audio: tShared('typeAudio'),
    image: tShared('typeImage'),
    pdf: tShared('typePdf'),
  };

  return (
    <AppShell onPurchaseCompleted={vm.loadDetail}>
      <div className={styles.page}>
        <div className={styles.topBar}>
          <Button variant="secondary" size="sm" onClick={vm.goToMarketplace}>
            {strings.backToMarketplace}
          </Button>
          {vm.detail?.ownershipStatus === 'creator_owned' ? (
            <Button variant="secondary" size="sm" onClick={vm.goToListings}>
              {strings.backToListings}
            </Button>
          ) : null}
        </div>

        {vm.loading && !vm.detail ? (
          <Spinner size="lg" label={tShared('loadingText')} centered />
        ) : vm.error && !vm.detail ? (
          <div className={styles.errorBox} role="alert">
            {vm.error}
          </div>
        ) : vm.detail ? (
          <>
            {vm.error ? (
              <div className={styles.errorBox} role="alert">
                {vm.error}
              </div>
            ) : null}

            <section className={styles.heroCard} aria-label={vm.detail.title}>
              <PlaceholderMediaSvg
                contentType={vm.detail.contentType}
                label={typeLabelMap[vm.detail.contentType]}
              />

              <div className={styles.heroInfo}>
                <div className={styles.badges}>
                  <Badge tone={vm.detail.status === 'listed' ? 'success' : 'danger'}>
                    {vm.detail.status === 'listed' ? tShared('statusListed') : tShared('statusDelisted')}
                  </Badge>
                  {vm.detail.ownershipStatus === 'purchased' ? (
                    <Badge tone="success">{tShared('badgePurchased')}</Badge>
                  ) : null}
                  {vm.detail.ownershipStatus === 'creator_owned' ? (
                    <Badge tone="creator">{tShared('badgeYourListing')}</Badge>
                  ) : null}
                  {vm.detail.isManualPrice ? (
                    <Badge tone="warning">{tShared('badgeManualPrice')}</Badge>
                  ) : (
                    <Badge tone="primary">{tShared('badgeSuggestedPrice')}</Badge>
                  )}
                </div>

                <h1 className={styles.title}>{vm.detail.title}</h1>
                <p className={styles.description}>{vm.detail.description}</p>

                <div className={styles.metaGrid}>
                  <div>
                    <span>{tShared('creatorLabel')}: </span>
                    <strong>{vm.detail.creatorDisplayName}</strong>
                  </div>
                  <div>
                    <span>{tShared('categoryLabel')}: </span>
                    <strong>{vm.detail.category}</strong>
                  </div>
                  <div>
                    <span>{tShared('fileSizeLabel')}: </span>
                    <strong>{formatBytes(vm.detail.fileSizeBytes)}</strong>
                  </div>
                  <div>
                    <span>{strings.listedOnLabel}: </span>
                    <strong>{vm.detail.listedAt ? vm.detail.listedAt.slice(0, 10) : '—'}</strong>
                  </div>
                  <div>
                    <span>{tShared('purchasesLabel')}: </span>
                    <strong>{vm.detail.purchaseCount}</strong>
                  </div>
                  <div>
                    <span>{tShared('usesLabel')}: </span>
                    <strong>{vm.detail.useCount}</strong>
                  </div>
                  {vm.detail.purchasePriceCents !== null ? (
                    <div>
                      <span>{strings.paidPriceLabel}: </span>
                      <strong>{formatUsd(vm.detail.purchasePriceCents)}</strong>
                    </div>
                  ) : null}
                  {vm.detail.purchasedAt ? (
                    <div>
                      <span>{strings.purchasedOnLabel}: </span>
                      <strong>{vm.detail.purchasedAt.slice(0, 10)}</strong>
                    </div>
                  ) : null}
                </div>

                <div className={styles.priceRow}>
                  <div>
                    <div className={styles.priceSub}>{strings.currentPriceLabel}</div>
                    <div className={styles.priceMain}>{formatUsd(vm.detail.priceCents)}</div>
                    <div className={styles.priceSub}>
                      {strings.suggestedPriceLabel}: {formatUsd(vm.detail.suggestedPriceCents)}
                    </div>
                  </div>

                  <div className={styles.actions}>
                    {vm.detail.ownershipStatus === 'purchased' ||
                    vm.detail.ownershipStatus === 'creator_owned' ? (
                      <Button variant="success" onClick={vm.goToViewer}>
                        {tShared('actionUseIt')}
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="secondary"
                          disabled={vm.detail.inCart}
                          loading={vm.addingToCart}
                          onClick={vm.handleAddToCart}
                        >
                          {vm.detail.inCart ? tShared('actionInCart') : tShared('actionAddToCart')}
                        </Button>
                        <Button variant="primary" onClick={vm.handleBuyNow}>
                          {tShared('actionBuyNow')}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {vm.detail.ownershipStatus === 'creator_owned' ? (
              <section className={styles.panel} aria-label={strings.creatorPriceControlTitle}>
                <h2 className={styles.panelTitle}>{strings.creatorPriceControlTitle}</h2>
                <form className={styles.priceForm} onSubmit={vm.handleUpdatePrice}>
                  <TextInput
                    id="detail-update-price"
                    type="number"
                    min="1"
                    step="0.5"
                    label={strings.newPriceLabel}
                    value={vm.newPriceUsd}
                    onChange={(e) => vm.setNewPriceUsd(e.target.value)}
                  />
                  <Button type="submit" variant="primary" loading={vm.updatingPrice}>
                    {strings.updatePriceBtn}
                  </Button>
                </form>
                {vm.priceUpdated ? (
                  <div className={styles.successBox} role="status">
                    {strings.priceUpdatedNote}
                  </div>
                ) : null}
              </section>
            ) : null}

            <div className={styles.panelsGrid}>
              <section className={styles.panel} aria-label={strings.priceHistoryTitle}>
                <h2 className={styles.panelTitle}>{strings.priceHistoryTitle}</h2>
                <PriceHistoryChart
                  entries={vm.detail.priceHistory}
                  listingPriceLabel={strings.priceHistoryListingLabel}
                  suggestedPriceLabel={strings.priceHistorySuggestedLabel}
                  formatUsd={formatUsd}
                />

                <h3>{strings.priceLogTitle}</h3>
                <ul className={styles.logList}>
                  {vm.detail.priceHistory.map((entry) => (
                    <li key={entry.id} className={styles.logItem}>
                      <div>
                        <strong>{entry.recordedAt.slice(0, 10)}</strong>
                        <div className={styles.logReason}>{entry.reason}</div>
                      </div>
                      <span className={styles.logAmount}>{formatUsd(entry.priceCents)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={styles.panel} aria-label={strings.pricingBreakdownTitle}>
                <h2 className={styles.panelTitle}>{strings.pricingBreakdownTitle}</h2>
                <p className={styles.description}>{vm.detail.pricingReason}</p>
                <ul className={styles.logList}>
                  {vm.detail.pricingBreakdown.map((item) => (
                    <li key={item.factorKey} className={styles.logItem}>
                      <div>
                        <strong>{item.label}</strong>
                        <div className={styles.logReason}>{item.explanation}</div>
                      </div>
                      <span className={styles.logAmount}>
                        {item.adjustmentCents >= 0 ? '+' : ''}
                        {formatUsd(item.adjustmentCents)}
                      </span>
                    </li>
                  ))}
                </ul>

                <h2 className={styles.panelTitle}>{strings.forecastTitle}</h2>
                <div className={styles.kpiGrid}>
                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>{strings.kpiViews}</span>
                    <span className={styles.kpiValue}>{vm.detail.forecast14d.projectedViews}</span>
                  </div>
                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>{strings.kpiPurchases}</span>
                    <span className={styles.kpiValue}>{vm.detail.forecast14d.projectedPurchases}</span>
                  </div>
                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>{strings.kpiRevenue}</span>
                    <span className={styles.kpiValue}>
                      {formatUsd(vm.detail.forecast14d.projectedRevenueCents)}
                    </span>
                  </div>
                  <div className={styles.kpiCard}>
                    <span className={styles.kpiLabel}>{strings.kpiConversion}</span>
                    <span className={styles.kpiValue}>
                      {vm.detail.forecast14d.projectedConversionRate}%
                    </span>
                  </div>
                </div>
                <ForecastChart
                  points={vm.detail.forecast14d.points}
                  revenueLabel={strings.chartRevenueLabel}
                  viewsLabel={strings.chartViewsLabel}
                  dayPrefix={strings.chartDayPrefix}
                  purchasesSuffix={strings.chartPurchasesSuffix}
                  formatUsd={formatUsd}
                />
              </section>
            </div>
          </>
        ) : null}
      </div>

      <CartCheckoutModal
        open={vm.checkoutOpen}
        directItems={vm.directCheckoutItems}
        onClose={() => vm.setCheckoutOpen(false)}
        onCheckoutSuccess={() => {
          void vm.loadDetail();
        }}
      />
    </AppShell>
  );
}
