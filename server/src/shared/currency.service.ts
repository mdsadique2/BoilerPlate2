export type SupportedCurrency = 'USD';

export interface MoneyAmount {
  amountCents: number;
  currency: SupportedCurrency;
}

const FX_RATES_FROM_USD: Record<SupportedCurrency, number> = {
  USD: 1,
};

/**
 * Currency service isolating money formatting and future FX conversions
 * so multi-currency support can be enabled without database schema rewrites.
 */
export class CurrencyService {
  convert(amount: MoneyAmount, targetCurrency: SupportedCurrency): MoneyAmount {
    if (amount.currency === targetCurrency) {
      return { ...amount };
    }
    const usdAmount = amount.amountCents / FX_RATES_FROM_USD[amount.currency];
    return {
      amountCents: Math.round(usdAmount * FX_RATES_FROM_USD[targetCurrency]),
      currency: targetCurrency,
    };
  }

  format(amount: MoneyAmount, locale = 'en-US'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: amount.currency,
    }).format(amount.amountCents / 100);
  }
}

export const currencyService = new CurrencyService();
