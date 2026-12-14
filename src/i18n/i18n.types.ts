export type AppLocale = 'en' | 'ar';
export type TextDirection = 'ltr' | 'rtl';

export type LocalizedDict<T extends Record<string, string>> = Record<AppLocale, T>;
