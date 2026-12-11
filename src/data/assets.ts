import type { CurrencyCode, Locale } from '../types/chillrox';

export const ASSETS = {
  logo: '/assets/aistudio/image_4__76b54454.webp',
  heroShowcase: '/src/assets/images/hero_chillrox_showcase_1797008582155.jpg',
  adminLionBanner: '/src/assets/images/banner_admin_lion_1797008582851.jpg',
  gamingPromo: '/src/assets/images/banner_gaming_promo_1797008585664.jpg',
  fashionPromo: '/src/assets/images/banner_fashion_promo_1797008583261.jpg',
  headphonesStudio: '/src/assets/images/prod_audio_headphones_1797008583297.jpg',
  smartphoneStudio: '/src/assets/images/prod_flagship_phone_1797008584246.jpg',
} as const;

export const CURRENCY_RATES: Record<
  CurrencyCode,
  { symbol: string; symbolAr: string; rate: number; labelEn: string; labelAr: string }
> = {
  EGP: { symbol: 'EGP ', symbolAr: 'ج.م ', rate: 50, labelEn: 'EGP (جنيه مصري)', labelAr: 'جنيه مصري (ج.م)' },
  USD: { symbol: '$', symbolAr: '$', rate: 1, labelEn: 'USD ($)', labelAr: 'دولار ($)' },
  SAR: { symbol: 'SAR ', symbolAr: 'ر.س ', rate: 3.75, labelEn: 'SAR (ر.س)', labelAr: 'ريال سعودي (ر.س)' },
  AED: { symbol: 'AED ', symbolAr: 'د.إ ', rate: 3.67, labelEn: 'AED (د.إ)', labelAr: 'درهم إماراتي (د.إ)' },
  EUR: { symbol: '€', symbolAr: '€', rate: 0.92, labelEn: 'EUR (€)', labelAr: 'يورو (€)' },
};

export function formatMoney(amountUsd: number, currency: CurrencyCode, locale: Locale): string {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.EGP;
  const converted = amountUsd * cfg.rate;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'EGP' || (converted % 1 === 0 && converted >= 1000) ? 0 : 2,
    maximumFractionDigits: currency === 'EGP' ? 0 : 2,
  });
  if (currency === 'EGP' || currency === 'SAR' || currency === 'AED') {
    return locale === 'ar' ? `${formatted} ${cfg.symbolAr.trim()}` : `${formatted} ${cfg.symbol.trim()}`;
  }
  return `${cfg.symbol}${formatted}`;
}
