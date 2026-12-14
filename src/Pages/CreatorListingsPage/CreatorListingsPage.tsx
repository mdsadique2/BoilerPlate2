import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { EmptyState } from '../../components/EmptyState/EmptyState.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { ContentCard } from '../../Composites/ContentCard/ContentCard.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { CREATOR_LISTINGS_STRINGS } from './CreatorListingsPage.strings.ts';
import styles from './CreatorListingsPage.module.css';
import { useCreatorListingsPage } from './CreatorListingsPageHook.ts';

export function CreatorListingsPage() {
  const { selectStrings, tShared, formatUsd } = useI18n();
  const strings = selectStrings(CREATOR_LISTINGS_STRINGS);
  const vm = useCreatorListingsPage();

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>{strings.pageTitle}</h1>
            <p className={styles.subtitle}>{strings.pageSubtitle}</p>
          </div>
          <Button variant="primary" onClick={vm.goToStudio}>
            {strings.createNewBtn}
          </Button>
        </header>

        <section className={styles.statsRow} aria-label="Creator Metrics">
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{strings.statsListed}</span>
            <span className={styles.statValue}>{vm.activeCount}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{strings.statsPurchases}</span>
            <span className={styles.statValue}>{vm.totalPurchases}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{strings.statsUses}</span>
            <span className={styles.statValue}>{vm.totalUses}</span>
          </div>
        </section>

        {vm.error ? (
          <div className={styles.errorBox} role="alert">
            {vm.error}
          </div>
        ) : null}

        {vm.loading ? (
          <Spinner size="lg" label={tShared('loadingText')} centered />
        ) : vm.contents.length === 0 ? (
          <EmptyState
            title={strings.emptyTitle}
            description={strings.emptyDescription}
            action={
              <Button variant="primary" onClick={vm.goToStudio}>
                {strings.createNewBtn}
              </Button>
            }
          />
        ) : (
          <section className={styles.grid} aria-label={strings.pageTitle}>
            {vm.contents.map((item) => (
              <ContentCard
                key={item.id}
                detailHref={`/content/${item.id}`}
                title={item.title}
                description={item.description}
                contentType={item.contentType}
                category={item.category}
                fileSizeBytes={item.fileSizeBytes}
                priceDisplay={formatUsd(item.priceCents)}
                priceSubtext={
                  item.isManualPrice
                    ? `${tShared('suggestedWasPrefix')} ${formatUsd(item.suggestedPriceCents)}`
                    : undefined
                }
                badges={
                  <>
                    <Badge
                      tone={
                        item.status === 'listed'
                          ? 'success'
                          : item.status === 'delisted'
                            ? 'danger'
                            : 'neutral'
                      }
                    >
                      {item.status === 'listed'
                        ? tShared('statusListed')
                        : item.status === 'delisted'
                          ? tShared('statusDelisted')
                          : tShared('statusDraft')}
                    </Badge>
                    {item.isManualPrice ? (
                      <Badge tone="warning">{tShared('badgeManualPrice')}</Badge>
                    ) : (
                      <Badge tone="primary">{tShared('badgeSuggestedPrice')}</Badge>
                    )}
                  </>
                }
                extraMeta={
                  <>
                    <span>
                      {tShared('purchasesLabel')}: <strong>{item.purchaseCount}</strong>
                    </span>
                    <span>
                      {tShared('usesLabel')}: <strong>{item.useCount}</strong>
                    </span>
                  </>
                }
                actions={
                  <>
                    <Button variant="ghost" size="sm" onClick={() => vm.goToDetail(item.id)}>
                      {tShared('actionDetails')}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => vm.goToViewer(item.id)}>
                      {tShared('actionUseIt')}
                    </Button>
                    {item.status === 'listed' ? (
                      <Button
                        variant="danger"
                        size="sm"
                        loading={vm.busyId === item.id}
                        onClick={() => vm.handleDelist(item.id)}
                      >
                        {vm.busyId === item.id ? strings.delistingBtn : strings.delistBtn}
                      </Button>
                    ) : null}
                  </>
                }
              />
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
