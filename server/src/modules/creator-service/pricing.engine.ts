import type {
  CatalogBenchmark,
  ContentType,
  PriceEstimateResult,
  PricingBreakdownItem,
} from './creator.types.ts';

export interface PricingContext {
  contentType: ContentType;
  fileSizeBytes: number;
  category: string;
  benchmarks: CatalogBenchmark;
}

/**
 * Extensible PricingFactor contract.
 * Future factors (duration, resolution, creator tier, licensing) can implement this
 * interface and register in DEFAULT_PRICING_FACTORS without touching core pricing flow.
 */
export interface PricingFactor {
  readonly key: string;
  evaluate(ctx: PricingContext, runningTotalCents: number): PricingBreakdownItem;
}

const BASE_PRICE_BY_TYPE: Record<ContentType, { cents: number; label: string; rationale: string }> = {
  video: {
    cents: 2400,
    label: 'Video Format Base',
    rationale: 'Video content carries high production value and strong customer retention.',
  },
  pdf: {
    cents: 1400,
    label: 'Text / PDF Format Base',
    rationale: 'Structured guides and PDFs command solid reference value.',
  },
  audio: {
    cents: 1200,
    label: 'Audio Format Base',
    rationale: 'Audio packs and tracks fit mid-tier digital licensing benchmarks.',
  },
  image: {
    cents: 900,
    label: 'Image Format Base',
    rationale: 'Visual assets are priced for accessible high-volume licensing.',
  },
};

const ContentTypeBaseFactor: PricingFactor = {
  key: 'content_type_base',
  evaluate(ctx) {
    const config = BASE_PRICE_BY_TYPE[ctx.contentType];
    return {
      factorKey: this.key,
      label: config.label,
      adjustmentCents: config.cents,
      explanation: config.rationale,
    };
  },
};

const FileSizeTierFactor: PricingFactor = {
  key: 'file_size_tier',
  evaluate(ctx) {
    const sizeMb = ctx.fileSizeBytes / (1024 * 1024);

    if (sizeMb < 5) {
      return {
        factorKey: this.key,
        label: 'Lightweight Asset (< 5 MB)',
        adjustmentCents: -100,
        explanation: `Compact file size (${sizeMb.toFixed(1)} MB) aligns with quick-consume micro-assets.`,
      };
    }
    if (sizeMb < 50) {
      return {
        factorKey: this.key,
        label: 'Standard Payload (5–50 MB)',
        adjustmentCents: 300,
        explanation: `Medium asset footprint (${sizeMb.toFixed(1)} MB) signals substantial included material.`,
      };
    }
    if (sizeMb < 250) {
      return {
        factorKey: this.key,
        label: 'Rich Package (50–250 MB)',
        adjustmentCents: 750,
        explanation: `Large file size (${sizeMb.toFixed(1)} MB) reflects high-fidelity or multi-part depth.`,
      };
    }
    return {
      factorKey: this.key,
      label: 'Studio / Flagship Bundle (250+ MB)',
      adjustmentCents: 1350,
      explanation: `High-volume payload (${sizeMb.toFixed(0)} MB) qualifies for flagship bundle pricing.`,
    };
  },
};

const CatalogMarketSignalFactor: PricingFactor = {
  key: 'catalog_market_signal',
  evaluate(ctx, runningTotalCents) {
    const { listedCountForType, avgPriceForTypeCents, totalPurchasesForType, totalUsesForType } =
      ctx.benchmarks;

    if (listedCountForType === 0 || avgPriceForTypeCents === 0) {
      return {
        factorKey: this.key,
        label: 'First-Mover Catalog Signal',
        adjustmentCents: 200,
        explanation: `No competing ${ctx.contentType} listings in catalog yet — slight scarcity premium applied.`,
      };
    }

    const avgPurchasesPerListing = totalPurchasesForType / listedCountForType;
    const avgUsesPerListing = totalUsesForType / listedCountForType;
    const demandMultiplier = avgPurchasesPerListing >= 2 ? 1.12 : avgPurchasesPerListing >= 1 ? 1.04 : 0.96;

    // Anchor 35% toward live system catalog average and apply demand velocity
    const anchored = runningTotalCents * 0.65 + avgPriceForTypeCents * 0.35;
    const adjustedTarget = Math.round(anchored * demandMultiplier);
    const delta = adjustedTarget - runningTotalCents;

    const demandTone =
      avgPurchasesPerListing >= 2
        ? 'strong buyer demand'
        : avgPurchasesPerListing >= 1
          ? 'healthy purchase velocity'
          : 'competitive supply';

    return {
      factorKey: this.key,
      label: 'System Market Benchmark',
      adjustmentCents: delta,
      explanation: `Benchmarked against ${listedCountForType} active ${ctx.contentType} listing(s) averaging $${(avgPriceForTypeCents / 100).toFixed(2)} with ${demandTone} (${totalPurchasesForType} purchases, ${totalUsesForType} uses; ${avgUsesPerListing.toFixed(1)} uses/listing).`,
    };
  },
};

export class PricingEngine {
  private readonly factors: PricingFactor[];

  constructor(factors: PricingFactor[] = [ContentTypeBaseFactor, FileSizeTierFactor, CatalogMarketSignalFactor]) {
    this.factors = factors;
  }

  estimate(ctx: PricingContext): PriceEstimateResult {
    const breakdown: PricingBreakdownItem[] = [];
    let runningTotal = 0;

    for (const factor of this.factors) {
      const item = factor.evaluate(ctx, runningTotal);
      breakdown.push(item);
      runningTotal += item.adjustmentCents;
    }

    // Round to nearest 50 cents and enforce minimum $1.99
    const rounded = Math.max(200, Math.round(runningTotal / 50) * 50);
    const sizeMb = (ctx.fileSizeBytes / (1024 * 1024)).toFixed(1);
    const summaryReason = `Suggested $${(rounded / 100).toFixed(2)} USD for a ${sizeMb} MB ${ctx.contentType.toUpperCase()} asset based on format baseline, payload size tier, and ${ctx.benchmarks.listedCountForType} comparable system listing(s) (${ctx.benchmarks.totalPurchasesForType} historical purchases).`;

    return {
      suggestedPriceCents: rounded,
      currency: 'USD',
      breakdown,
      summaryReason,
      comparableListingsCount: ctx.benchmarks.listedCountForType,
      avgCategoryPriceCents: ctx.benchmarks.avgPriceForCategoryCents,
    };
  }
}

export const pricingEngine = new PricingEngine();
