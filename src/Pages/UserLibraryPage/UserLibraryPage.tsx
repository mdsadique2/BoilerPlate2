import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { EmptyState } from '../../components/EmptyState/EmptyState.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { ViewToggle } from '../../components/ViewToggle/ViewToggle.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { ContentCard } from '../../Composites/ContentCard/ContentCard.tsx';
import { SearchFilterBar } from '../../Composites/SearchFilterBar/SearchFilterBar.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { USER_LIBRARY_STRINGS } from './UserLibraryPage.strings.ts';
import styles from './UserLibraryPage.module.css';
import { useUserLibraryPage } from './UserLibraryPageHook.ts';

export function UserLibraryPage() {
  const { selectStrings, tShared, formatUsd } = useI18n();
  const strings = selectStrings(USER_LIBRARY_STRINGS);
  const vm = useUserLibraryPage();

  return (
    <AppShell onPurchaseCompleted={vm.loadLibrary}>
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
          </div>
        </header>

        <SearchFilterBar
          idPrefix="library"
          values={vm.filters}
          categories={vm.categories}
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
          <EmptyState
            title={strings.emptyTitle}
            description={strings.emptyDescription}
            action={
              <Button variant="primary" onClick={vm.goToDashboard}>
                {strings.browseBtn}
              </Button>
            }
          />
        ) : (
          <section
            className={vm.viewMode === 'list' ? styles.list : styles.grid}
            aria-label={strings.pageTitle}
          >
            {vm.items.map((item) => (
              <ContentCard
                key={item.contentId}
                layout={vm.viewMode}
                detailHref={`/content/${item.contentId}`}
                title={item.title}
                description={item.description}
                contentType={item.contentType}
                category={item.category}
                fileSizeBytes={item.fileSizeBytes}
                creatorDisplayName={item.creatorDisplayName}
                priceDisplay={`${strings.purchasePriceLabel}: ${formatUsd(item.purchasePriceCents)}`}
                priceSubtext={`${strings.currentPriceLabel}: ${formatUsd(item.currentPriceCents)}`}
                badges={
                  <>
                    <Badge tone="success">{tShared('badgePurchased')}</Badge>
                    {item.currentStatus === 'delisted' ? (
                      <Badge tone="neutral">{tShared('statusDelisted')}</Badge>
                    ) : null}
                  </>
                }
                extraMeta={
                  <>
                    <span>
                      {strings.purchasedOnLabel}:{' '}
                      <strong>{item.purchasedAt.slice(0, 10)}</strong>
                    </span>
                    <span>
                      {tShared('usesLabel')}: <strong>{item.useCount}</strong>
                    </span>
                  </>
                }
                actions={
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => vm.goToDetail(item.contentId)}
                    >
                      {tShared('actionDetails')}
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => vm.goToViewer(item.contentId)}
                    >
                      {tShared('actionUseIt')}
                    </Button>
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
