import type { ContentType } from '../../api/types.ts';
import { Badge } from '../../components/Badge/Badge.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { ForecastChart } from '../../components/ForecastChart/ForecastChart.tsx';
import { TextAreaInput, TextInput } from '../../components/Input/TextInput.tsx';
import { Modal } from '../../components/Modal/Modal.tsx';
import { PlaceholderMediaSvg } from '../../components/PlaceholderMediaSvg/PlaceholderMediaSvg.tsx';
import { Select } from '../../components/Select/Select.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { AppShell } from '../../Composites/AppShell/AppShell.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { CREATOR_STUDIO_STRINGS } from './CreatorStudioPage.strings.ts';
import styles from './CreatorStudioPage.module.css';
import { CATEGORY_OPTIONS, useCreatorStudioPage } from './CreatorStudioPageHook.ts';

export function CreatorStudioPage() {
  const { selectStrings, tShared, formatUsd, formatBytes } = useI18n();
  const strings = selectStrings(CREATOR_STUDIO_STRINGS);
  const vm = useCreatorStudioPage();

  const typeLabelMap: Record<ContentType, string> = {
    video: tShared('typeVideo'),
    audio: tShared('typeAudio'),
    image: tShared('typeImage'),
    pdf: tShared('typePdf'),
  };

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>{strings.pageTitle}</h1>
            <p className={styles.subtitle}>{strings.pageSubtitle}</p>
          </div>
        </header>

        {vm.error ? (
          <div className={styles.errorBox} role="alert">
            {vm.error}
          </div>
        ) : null}

        <div className={styles.layoutGrid}>
          {/* Step 1: Content Creation */}
          <section className={styles.panel} aria-labelledby="studio-step-1">
            <div className={styles.panelHeader}>
              <h2 id="studio-step-1" className={styles.panelTitle}>
                {strings.step1Title}
              </h2>
              <Button variant="secondary" size="sm" onClick={vm.fillSample}>
                {strings.sampleBtn}
              </Button>
            </div>

            <div className={styles.fileDrop}>
              <label htmlFor="studio-file-inspect">
                <strong>{strings.filePickerLabel}</strong>
              </label>
              <input
                id="studio-file-inspect"
                type="file"
                className={styles.fileInput}
                onChange={vm.handleFileInspect}
              />
              <span>{strings.filePickerHint}</span>
            </div>

            <TextInput
              id="studio-title"
              label={strings.titleLabel}
              placeholder={strings.titlePlaceholder}
              value={vm.title}
              onChange={(e) => vm.setTitle(e.target.value)}
            />

            <TextAreaInput
              id="studio-description"
              label={strings.descLabel}
              placeholder={strings.descPlaceholder}
              value={vm.description}
              onChange={(e) => vm.setDescription(e.target.value)}
            />

            <div className={styles.twoCol}>
              <Select
                id="studio-type"
                label={strings.typeLabel}
                value={vm.contentType}
                onChange={(e) => vm.setContentType(e.target.value as ContentType)}
                options={[
                  { value: 'video', label: tShared('typeVideo') },
                  { value: 'audio', label: tShared('typeAudio') },
                  { value: 'image', label: tShared('typeImage') },
                  { value: 'pdf', label: tShared('typePdf') },
                ]}
              />

              <Select
                id="studio-category"
                label={strings.categoryLabel}
                value={vm.category}
                onChange={(e) => vm.setCategory(e.target.value)}
                options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
              />
            </div>

            <TextInput
              id="studio-size"
              type="number"
              min="0.1"
              step="0.5"
              label={strings.sizeMbLabel}
              value={vm.sizeMb}
              onChange={(e) => vm.setSizeMb(e.target.value)}
            />

            <PlaceholderMediaSvg
              contentType={vm.contentType}
              label={typeLabelMap[vm.contentType]}
            />

            <Button
              variant="primary"
              loading={vm.estimating}
              fullWidth
              onClick={vm.handlePriceIt}
            >
              {vm.estimating ? strings.pricingBusyBtn : strings.priceItBtn}
            </Button>
          </section>

          {/* Step 2 & 3: Pricing + Reason + Forecast */}
          <div className={styles.page}>
            {!vm.estimate ? (
              <section className={styles.panel}>
                <h2 className={styles.panelTitle}>{strings.step2Title}</h2>
                <p className={styles.subtitle}>{strings.promptRunPriceFirst}</p>
              </section>
            ) : (
              <>
                <section className={styles.panel} aria-labelledby="studio-step-2">
                  <h2 id="studio-step-2" className={styles.panelTitle}>
                    {strings.step2Title}
                  </h2>

                  <div className={styles.priceBanner}>
                    <div>
                      <div className={styles.kpiLabel}>{strings.suggestedPriceLabel}</div>
                      <div className={styles.suggestedBig}>
                        {formatUsd(vm.estimate.suggestedPriceCents)}
                      </div>
                    </div>
                    {vm.isManualOverride ? (
                      <Button variant="secondary" size="sm" onClick={vm.handleAcceptSuggested}>
                        {strings.acceptSuggestedBtn}
                      </Button>
                    ) : (
                      <Badge tone="primary">{tShared('badgeSuggestedPrice')}</Badge>
                    )}
                  </div>

                  <TextInput
                    id="studio-final-price"
                    type="number"
                    min="1"
                    step="0.5"
                    label={strings.yourPriceLabel}
                    value={vm.priceUsdInput}
                    onChange={(e) => vm.setPriceUsdInput(e.target.value)}
                  />

                  {vm.isManualOverride ? (
                    <div className={styles.manualNotice} role="status">
                      <Badge tone="warning">{tShared('badgeManualPrice')}</Badge>
                      <span>
                        {strings.manualOverrideNote} {strings.suggestedWasNote}{' '}
                        <strong>{formatUsd(vm.estimate.suggestedPriceCents)}</strong>
                      </span>
                    </div>
                  ) : null}

                  <div>
                    <strong>{strings.reasoningHeading}</strong>
                    <p className={styles.subtitle}>{vm.estimate.summaryReason}</p>
                  </div>

                  <ul className={styles.breakdownList}>
                    {vm.estimate.breakdown.map((factor) => (
                      <li key={factor.factorKey} className={styles.breakdownItem}>
                        <div>
                          <strong>{factor.label}</strong>
                          <div className={styles.breakdownReason}>{factor.explanation}</div>
                        </div>
                        <span className={styles.breakdownAmount}>
                          {factor.adjustmentCents >= 0 ? '+' : ''}
                          {formatUsd(factor.adjustmentCents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                {vm.forecast ? (
                  <section className={styles.panel} aria-labelledby="studio-step-3">
                    <div className={styles.horizonBar}>
                      <h2 id="studio-step-3" className={styles.panelTitle}>
                        {strings.step3Title}
                      </h2>
                      {vm.forecasting ? <Spinner size="sm" label={tShared('loadingText')} /> : null}
                      <div className={styles.horizonPresets}>
                        {[14, 30, 60, 90].map((days) => (
                          <Button
                            key={days}
                            size="sm"
                            variant={vm.horizonDays === days ? 'primary' : 'secondary'}
                            onClick={() => vm.setHorizonDays(days)}
                          >
                            {days} {strings.daysUnit}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <label htmlFor="horizon-slider" className={styles.kpiLabel}>
                      {strings.horizonLabel}: <strong>{vm.horizonDays} {strings.daysUnit}</strong>
                    </label>
                    <input
                      id="horizon-slider"
                      type="range"
                      min={14}
                      max={90}
                      value={vm.horizonDays}
                      onChange={(e) => vm.setHorizonDays(Number(e.target.value))}
                    />

                    <div className={styles.kpiGrid}>
                      <div className={styles.kpiCard}>
                        <span className={styles.kpiLabel}>{strings.kpiViews}</span>
                        <span className={styles.kpiValue}>{vm.forecast.projectedViews}</span>
                      </div>
                      <div className={styles.kpiCard}>
                        <span className={styles.kpiLabel}>{strings.kpiPurchases}</span>
                        <span className={styles.kpiValue}>{vm.forecast.projectedPurchases}</span>
                      </div>
                      <div className={styles.kpiCard}>
                        <span className={styles.kpiLabel}>{strings.kpiRevenue}</span>
                        <span className={styles.kpiValue}>
                          {formatUsd(vm.forecast.projectedRevenueCents)}
                        </span>
                      </div>
                      <div className={styles.kpiCard}>
                        <span className={styles.kpiLabel}>{strings.kpiConversion}</span>
                        <span className={styles.kpiValue}>
                          {vm.forecast.projectedConversionRate}%
                        </span>
                      </div>
                    </div>

                    <ForecastChart
                      points={vm.forecast.points}
                      revenueLabel={strings.chartRevenueLabel}
                      viewsLabel={strings.chartViewsLabel}
                      dayPrefix={strings.chartDayPrefix}
                      purchasesSuffix={strings.chartPurchasesSuffix}
                      formatUsd={formatUsd}
                    />

                    <p className={styles.elasticityNote}>{vm.forecast.elasticitySummary}</p>

                    <div className={styles.ctaBar}>
                      <Button
                        variant="success"
                        disabled={vm.enteredPriceCents < 100}
                        onClick={() => vm.setPreviewOpen(true)}
                      >
                        {strings.previewBtn}
                      </Button>
                    </div>
                  </section>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={vm.previewOpen}
        title={strings.previewModalTitle}
        closeLabel={tShared('actionClose')}
        onClose={() => vm.setPreviewOpen(false)}
        footer={
          <>
            <Button variant="secondary" disabled={vm.listing} onClick={() => vm.setPreviewOpen(false)}>
              {tShared('actionCancel')}
            </Button>
            <Button variant="success" loading={vm.listing} onClick={vm.handleListIt}>
              {vm.listing ? strings.listingBusyBtn : strings.listItBtn}
            </Button>
          </>
        }
      >
        <p className={styles.subtitle}>{strings.previewModalHint}</p>
        <div className={styles.previewMeta}>
          <PlaceholderMediaSvg contentType={vm.contentType} label={typeLabelMap[vm.contentType]} />
          <h3>{vm.title}</h3>
          <p className={styles.subtitle}>{vm.description}</p>
          <div className={styles.horizonBar}>
            <span>
              {tShared('categoryLabel')}: <strong>{vm.category}</strong> ·{' '}
              {tShared('fileSizeLabel')}: <strong>{formatBytes(vm.fileSizeBytes)}</strong>
            </span>
            <strong>{formatUsd(vm.enteredPriceCents)}</strong>
          </div>
          {vm.isManualOverride && vm.estimate ? (
            <div className={styles.manualNotice}>
              <Badge tone="warning">{tShared('badgeManualPrice')}</Badge>
              <span>
                {strings.suggestedWasNote} {formatUsd(vm.estimate.suggestedPriceCents)}
              </span>
            </div>
          ) : null}
        </div>
      </Modal>
    </AppShell>
  );
}
