import React, { createContext, useContext, useEffect, useState } from 'react';
import { formatMoney } from '../data/assets';
import { getT } from '../i18n/translations';
import type { CurrencyCode, Locale } from '../types/chillrox';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  isRtl: boolean;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  t: ReturnType<typeof getT>;
  formatPrice: (amountUsd: number) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem('chillrox_locale');
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('chillrox_currency_v2') as CurrencyCode | null;
    if (saved && ['EGP', 'USD', 'SAR', 'AED', 'EUR'].includes(saved)) return saved;
    return 'EGP';
  });

  useEffect(() => {
    localStorage.setItem('chillrox_locale', locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    localStorage.setItem('chillrox_currency_v2', currency);
  }, [currency]);

  const setLocale = (loc: Locale) => setLocaleState(loc);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'en' ? 'ar' : 'en'));
  const setCurrency = (c: CurrencyCode) => setCurrencyState(c);
  const t = getT(locale);
  const formatPrice = (amountUsd: number) => formatMoney(amountUsd, currency, locale);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        isRtl: locale === 'ar',
        currency,
        setCurrency,
        t,
        formatPrice,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
};

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
