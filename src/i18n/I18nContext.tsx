import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppLocale, LocalizedDict, TextDirection } from './i18n.types.ts';
import { SHARED_STRINGS, type SharedStringKey } from './shared.strings.ts';

const LOCALE_STORAGE_KEY = 'contentsim:locale';

interface I18nContextValue {
  locale: AppLocale;
  dir: TextDirection;
  setLocale: (locale: AppLocale) => void;
  tShared: (key: SharedStringKey) => string;
  selectStrings: <T extends Record<string, string>>(dict: LocalizedDict<T>) => T;
  formatUsd: (cents: number) => string;
  formatBytes: (bytes: number) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLocale(): AppLocale {
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
  return saved === 'ar' ? 'ar' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(getInitialLocale);
  const dir: TextDirection = locale === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = useCallback((nextLocale: AppLocale) => {
    localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const tShared = useCallback(
    (key: SharedStringKey): string => SHARED_STRINGS[locale][key],
    [locale],
  );

  const selectStrings = useCallback(
    <T extends Record<string, string>>(dict: LocalizedDict<T>): T => dict[locale],
    [locale],
  );

  const formatUsd = useCallback(
    (cents: number): string => {
      const intlLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
      return new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: 'USD',
      }).format(cents / 100);
    },
    [locale],
  );

  const formatBytes = useCallback((bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir,
      setLocale,
      tShared,
      selectStrings,
      formatUsd,
      formatBytes,
    }),
    [locale, dir, setLocale, tShared, selectStrings, formatUsd, formatBytes],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
