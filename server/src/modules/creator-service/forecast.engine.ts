import type { CatalogBenchmark, ContentType, ForecastPoint, ForecastResult } from './creator.types.ts';

const BASE_DAILY_VIEWS_BY_TYPE: Record<ContentType, number> = {
  video: 42,
  image: 55,
  audio: 38,
  pdf: 34,
};

export class ForecastEngine {
  project(params: {
    contentType: ContentType;
    fileSizeBytes: number;
    suggestedPriceCents: number;
    targetPriceCents: number;
    horizonDays?: number;
    benchmarks: CatalogBenchmark;
  }): ForecastResult {
    const horizonDays = Math.min(90, Math.max(1, Math.round(params.horizonDays ?? 14)));
    const safeSuggested = Math.max(100, params.suggestedPriceCents);
    const safeTarget = Math.max(100, params.targetPriceCents);
    const isManualPrice = safeTarget !== safeSuggested;

    // Historical system activity lifts baseline visibility & conversion
    const catalogLiquidityBoost = 1 + Math.min(0.45, params.benchmarks.totalPurchasesForType * 0.03);
    const sizeMb = params.fileSizeBytes / (1024 * 1024);
    const depthBoost = sizeMb >= 50 ? 1.12 : sizeMb >= 5 ? 1.04 : 0.96;

    const baseDailyViews = BASE_DAILY_VIEWS_BY_TYPE[params.contentType] * catalogLiquidityBoost * depthBoost;

    // Price elasticity model: pricing above suggested dampens conversion; slightly below lifts volume
    const priceRatio = safeTarget / safeSuggested;
    const baseConversionRate = 0.048; // 4.8% at suggested price
    const elasticityExponent = -1.25;
    const rawConversion = baseConversionRate * Math.pow(priceRatio, elasticityExponent);
    const effectiveConversionRate = Math.min(0.18, Math.max(0.005, rawConversion));

    const points: ForecastPoint[] = [];
    let totalViews = 0;
    let totalPurchases = 0;
    let cumulativeRevenueCents = 0;
    let fractionalPurchaseCarry = 0;

    const startDate = new Date();
    for (let day = 1; day <= horizonDays; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);

      // Simulate slight launch spike in days 1–4, then steady organic rhythm with gentle 7-day cycle
      const launchBoost = day <= 4 ? 1.28 - day * 0.05 : 1.0;
      const weeklyWave = 1 + 0.12 * Math.sin((day / 7) * Math.PI * 2);
      const dayViews = Math.max(5, Math.round(baseDailyViews * launchBoost * weeklyWave));

      const expectedPurchases = dayViews * effectiveConversionRate + fractionalPurchaseCarry;
      const dayPurchases = Math.floor(expectedPurchases);
      fractionalPurchaseCarry = expectedPurchases - dayPurchases;

      const dayRevenueCents = dayPurchases * safeTarget;
      totalViews += dayViews;
      totalPurchases += dayPurchases;
      cumulativeRevenueCents += dayRevenueCents;

      points.push({
        day,
        dateLabel: date.toISOString().slice(0, 10),
        projectedViews: dayViews,
        projectedPurchases: dayPurchases,
        projectedRevenueCents: dayRevenueCents,
        cumulativeRevenueCents,
      });
    }

    const diffPct = Math.round(((safeTarget - safeSuggested) / safeSuggested) * 100);
    let elasticitySummary =
      'Priced right at system recommendation — balanced conversion velocity and revenue per sale.';
    if (diffPct > 5) {
      elasticitySummary = `Manual price is ${diffPct}% above suggested ($${(safeSuggested / 100).toFixed(2)}), lowering projected conversion rate to ${(effectiveConversionRate * 100).toFixed(1)}%.`;
    } else if (diffPct < -5) {
      elasticitySummary = `Manual price is ${Math.abs(diffPct)}% below suggested ($${(safeSuggested / 100).toFixed(2)}), boosting projected buyer conversion to ${(effectiveConversionRate * 100).toFixed(1)}%.`;
    }

    return {
      horizonDays,
      suggestedPriceCents: safeSuggested,
      targetPriceCents: safeTarget,
      currency: 'USD',
      isManualPrice,
      projectedViews: totalViews,
      projectedPurchases: totalPurchases,
      projectedRevenueCents: cumulativeRevenueCents,
      projectedConversionRate: Number((effectiveConversionRate * 100).toFixed(2)),
      elasticitySummary,
      points,
    };
  }
}

export const forecastEngine = new ForecastEngine();
