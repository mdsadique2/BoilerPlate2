import type { ContentType } from '../../api/types.ts';
import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { PlaceholderMediaSvg } from '../../components/PlaceholderMediaSvg/PlaceholderMediaSvg.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { CONTENT_VIEWER_STRINGS } from './ContentViewerPage.strings.ts';
import styles from './ContentViewerPage.module.css';
import { useContentViewerPage } from './ContentViewerPageHook.ts';

export function ContentViewerPage() {
  const { selectStrings, tShared, formatUsd, formatBytes } = useI18n();
  const strings = selectStrings(CONTENT_VIEWER_STRINGS);
  const vm = useContentViewerPage();

  const typeLabelMap: Record<ContentType, string> = {
    video: tShared('typeVideo'),
    audio: tShared('typeAudio'),
    image: tShared('typeImage'),
    pdf: tShared('typePdf'),
  };

  return (
    <AppShell>
      <div className={styles.page}>
        <div className={styles.topActions}>
          <Button variant="secondary" size="sm" onClick={vm.goBackToDashboard}>
            {strings.backToDashboard}
          </Button>
          <Button variant="secondary" size="sm" onClick={vm.goToLibrary}>
            {strings.backToLibrary}
          </Button>
        </div>

        {vm.loading && !vm.content ? (
          <Spinner size="lg" label={tShared('loadingText')} centered />
        ) : vm.error ? (
          <div className={styles.errorBox} role="alert">
            {vm.error}
          </div>
        ) : vm.content ? (
          <section className={styles.stageCard} aria-label={vm.content.title}>
            <div className={styles.mediaBox}>
              <PlaceholderMediaSvg
                contentType={vm.content.contentType}
                label={typeLabelMap[vm.content.contentType]}
              />
              <div className={styles.stageNotice}>
                <strong>{strings.simulatedStageTitle}</strong>
                <p>{strings.simulatedStageDesc}</p>
              </div>
            </div>

            <div className={styles.details}>
              <div className={styles.badges}>
                <Badge tone="primary">{strings.viewerBadge}</Badge>
                <Badge
                  tone={
                    vm.content.ownershipStatus === 'creator_owned' ? 'creator' : 'success'
                  }
                >
                  {vm.content.ownershipStatus === 'creator_owned'
                    ? tShared('badgeYourListing')
                    : tShared('badgePurchased')}
                </Badge>
                {vm.content.currentStatus === 'delisted' ? (
                  <Badge tone="neutral">{tShared('statusDelisted')}</Badge>
                ) : null}
              </div>

              <h1 className={styles.title}>{vm.content.title}</h1>
              <p className={styles.description}>{vm.content.description}</p>

              <div className={styles.metaList}>
                <div>
                  <span>{tShared('creatorLabel')}: </span>
                  <strong>{vm.content.creatorDisplayName}</strong>
                </div>
                <div>
                  <span>{tShared('categoryLabel')}: </span>
                  <strong>{vm.content.category}</strong>
                </div>
                <div>
                  <span>{tShared('fileSizeLabel')}: </span>
                  <strong>{formatBytes(vm.content.fileSizeBytes)}</strong>
                </div>
                <div>
                  <span>{strings.totalUsesLabel}: </span>
                  <strong>{vm.content.useCount}</strong>
                </div>
                {vm.content.purchasePriceCents !== null ? (
                  <div>
                    <span>{strings.purchasePriceLabel}: </span>
                    <strong>{formatUsd(vm.content.purchasePriceCents)}</strong>
                  </div>
                ) : null}
                <div>
                  <span>{strings.currentPriceLabel}: </span>
                  <strong>{formatUsd(vm.content.currentPriceCents)}</strong>
                </div>
              </div>

              <div className={styles.signalBox} role="status">
                {strings.usageRecordedNote}
              </div>

              <div>
                <Button variant="primary" size="sm" loading={vm.loading} onClick={vm.triggerUse}>
                  {strings.logAnotherUseBtn}
                </Button>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
