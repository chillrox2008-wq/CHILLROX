import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, BannerItem, HomepageSectionConfig, Product } from '../types/chillrox';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
}

const DEFAULT_SECTION_ORDER: HomepageSectionConfig[] = [
  { id: 'categories', enabled: true },
  { id: 'featured', enabled: true },
  { id: 'promo_banners', enabled: true },
  { id: 'custom_sections', enabled: true },
  { id: 'showcase_tabs', enabled: true },
  { id: 'recently_viewed', enabled: true },
];

function resolveBannerRoute(ctaLink?: string): AppRoute {
  const link = (ctaLink || '/products').trim();
  if (link.startsWith('/track')) return { view: 'track' };
  if (link.startsWith('/about')) return { view: 'about' };
  if (link.startsWith('/contact')) return { view: 'contact' };
  if (link.startsWith('/cart')) return { view: 'cart' };
  if (link.includes('deals=1')) return { view: 'products', dealsOnly: true };
  const catMatch = link.match(/category=([a-z0-9-_]+)/i);
  if (catMatch) return { view: 'products', category: catMatch[1] };
  return { view: 'products' };
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onQuickView }) => {
  const { locale, isRtl, t } = useLocale();
  const { products, categories, banners, settings } = useStore();
  const { recentlyViewed } = useCart();

  const [heroSlide, setHeroSlide] = useState(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [showcaseTab, setShowcaseTab] = useState<'bestsellers' | 'new' | 'deals' | 'recommended'>('bestsellers');

  const sortedBanners = useMemo(
    () => [...banners].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id),
    [banners],
  );

  const heroBanners = useMemo(
    () => sortedBanners.filter((b) => b.placement === 'hero' && b.isActive),
    [sortedBanners],
  );

  const promoBanners = useMemo(
    () =>
      sortedBanners.filter(
        (b) =>
          (b.placement === 'promo' || b.placement === 'promo_left' || b.placement === 'promo_right') &&
          b.isActive,
      ),
    [sortedBanners],
  );

  const customSections = useMemo(
    () => sortedBanners.filter((b) => b.placement === 'custom_section' && b.isActive),
    [sortedBanners],
  );

  const activeSlideIdx = heroBanners.length > 0 ? heroSlide % heroBanners.length : 0;
  const activeHeroBanner: BannerItem | null = heroBanners[activeSlideIdx] || null;

  const featuredProducts = useMemo(() => {
    const feat = products.filter((p) => p.isFeatured && p.status === 'active');
    return (feat.length >= 5 ? feat : products).slice(0, 5);
  }, [products]);

  const showcaseProducts = useMemo(() => {
    if (showcaseTab === 'bestsellers') {
      return [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);
    }
    if (showcaseTab === 'new') {
      return products.filter((p) => p.isNewArrival).slice(0, 5);
    }
    if (showcaseTab === 'deals') {
      return [...products].sort((a, b) => b.discountPercent - a.discountPercent).slice(0, 5);
    }
    return [...products].sort((a, b) => b.rating - a.rating).slice(0, 5);
  }, [products, showcaseTab]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 5),
    [recentlyViewed, products],
  );

  const sectionOrder = useMemo(() => {
    const configured = settings.homepageSections;
    if (!configured || configured.length === 0) return DEFAULT_SECTION_ORDER;
    return configured;
  }, [settings.homepageSections]);

  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const splitHeroHeading = (rawTitle: string) => {
    const dotSplit = rawTitle.split('.').map((s) => s.trim()).filter(Boolean);
    if (dotSplit.length >= 2) {
      return {
        line1: `${dotSplit[0]}.`,
        line2: `${dotSplit.slice(1).join('. ')}.`,
      };
    }
    const words = rawTitle.trim().split(/\s+/);
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      return {
        line1: words.slice(0, mid).join(' '),
        line2: words.slice(mid).join(' '),
      };
    }
    return { line1: rawTitle, line2: '' };
  };

  const renderSection = (sec: HomepageSectionConfig) => {
    if (!sec.enabled) return null;

    if (sec.id === 'categories') {
      return (
        <section key="categories" className="max-w-[1440px] mx-auto px-4 lg:px-8 mt-8 sm:mt-10">
          <div className="bg-white rounded-3xl border border-[#E8E3DA] shadow-sm p-5 sm:p-6 lg:p-8 flex flex-col lg:flex-row items-stretch lg:items-center gap-6 lg:gap-7">
            <div className="lg:w-64 shrink-0 flex items-center justify-between lg:justify-start gap-4">
              <div className="ps-4 border-s-[4px] border-[#C69A45]">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#101010] leading-tight">
                  {t.home.shopByCategories}
                </h2>
                <p className="text-sm text-[#777777] mt-1">{t.home.findExactly}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'products' })}
                aria-label={t.home.viewAllProducts}
                className="w-10 h-10 rounded-full gold-gradient text-[#101010] flex items-center justify-center shrink-0 shadow-xs cursor-pointer hover:scale-105 transition-transform"
              >
                <DirArrow className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-3.5">
              {categories.slice(0, 8).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'products', category: cat.slug })}
                  className="group bg-[#FAF9F6] hover:bg-white border border-[#EDE8DF] hover:border-[#C69A45] rounded-2xl p-3.5 flex flex-col items-center justify-between text-center transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                >
                  <div className="w-full h-14 sm:h-16 flex items-center justify-center p-1">
                    <ProductVisual visual={cat.imageUrl} alt={locale === 'ar' ? cat.nameAr : cat.nameEn} />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#101010] group-hover:text-[#9E731D] mt-2 line-clamp-1">
                    {locale === 'ar' ? cat.nameAr : cat.nameEn}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sec.id === 'featured') {
      return (
        <section key="featured" className="max-w-[1440px] mx-auto px-4 lg:px-8 mt-12 sm:mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div className="ps-4 border-s-[4px] border-[#C69A45]">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
                {t.home.featuredProducts}
              </h2>
              <p className="text-sm sm:text-base text-[#777777] mt-1">{t.home.handpicked}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'products' })}
              className="text-sm sm:text-base font-extrabold text-[#A47924] hover:text-[#101010] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{t.home.viewAllProducts}</span>
              <DirArrow className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                discountStyle="off"
                showQuickView={false}
                onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      );
    }

    if (sec.id === 'promo_banners') {
      if (promoBanners.length === 0) return null;
      return (
        <section
          key="promo_banners"
          className={`max-w-[1440px] mx-auto px-4 lg:px-8 mt-12 sm:mt-14 grid gap-5 sm:gap-6 ${
            promoBanners.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          {promoBanners.map((banner) => {
            const isLightCard = banner.placement === 'promo_right';
            const title = locale === 'ar' ? banner.titleAr || banner.titleEn : banner.titleEn;
            const subtitle =
              locale === 'ar' ? banner.subtitleAr || banner.subtitleEn : banner.subtitleEn;
            const badge = locale === 'ar' ? banner.badgeAr || banner.badgeEn : banner.badgeEn;
            const cta = locale === 'ar' ? banner.ctaAr || banner.ctaEn : banner.ctaEn;

            return (
              <div
                key={banner.id}
                className={`relative rounded-3xl overflow-hidden min-h-[250px] sm:min-h-[270px] flex items-center shadow-md group ${
                  isLightCard
                    ? 'bg-[#EFECE5] text-[#101010] border border-[#E8E3DA]'
                    : 'bg-[#101010] text-white border border-[#C69A45]/30'
                }`}
              >
                <img
                  src={banner.imageUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                    isLightCard ? 'object-top' : 'object-center'
                  }`}
                />
                <div
                  className={`absolute inset-0 ${
                    isLightCard
                      ? isRtl
                        ? 'bg-gradient-to-l from-[#F7F6F2]/95 via-[#F7F6F2]/75 to-transparent'
                        : 'bg-gradient-to-r from-[#F7F6F2]/95 via-[#F7F6F2]/75 to-transparent'
                      : isRtl
                        ? 'bg-gradient-to-l from-[#080808]/95 via-[#080808]/72 to-transparent'
                        : 'bg-gradient-to-r from-[#080808]/95 via-[#080808]/72 to-transparent'
                  }`}
                />

                <div className="relative z-10 p-6 sm:p-10 max-w-md">
                  {badge && (
                    <div
                      className={`inline-block font-display font-extrabold leading-none ${
                        isLightCard
                          ? 'px-3 py-1 rounded-full bg-[#101010] text-[#F4D48A] text-xs mb-2.5'
                          : 'text-3xl sm:text-4xl gold-text-gradient mb-2'
                      }`}
                    >
                      {badge}
                    </div>
                  )}
                  <h3
                    className={`font-display text-2xl sm:text-3xl font-extrabold leading-tight ${
                      isLightCard ? 'text-[#101010]' : 'text-white'
                    }`}
                  >
                    {title}
                  </h3>
                  {subtitle && (
                    <p
                      className={`text-sm sm:text-base font-medium mt-2 ${
                        isLightCard ? 'text-[#555555]' : 'text-[#DED8CC]'
                      }`}
                    >
                      {subtitle}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate(resolveBannerRoute(banner.ctaLink))}
                    className={`mt-5 font-extrabold text-sm px-6 py-3 rounded-full inline-flex items-center gap-2 shadow-md cursor-pointer ${
                      isLightCard
                        ? 'bg-[#101010] hover:bg-[#282828] text-white'
                        : 'gold-gradient gold-gradient-hover text-[#101010]'
                    }`}
                  >
                    <span>{cta}</span>
                    <DirArrow className={`w-4 h-4 ${isLightCard ? 'text-[#E5B653]' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      );
    }

    if (sec.id === 'custom_sections') {
      if (customSections.length === 0) return null;
      return (
        <div key="custom_sections" className="space-y-8 mt-12 sm:mt-14">
          {customSections.map((sectionBanner) => {
            const title =
              locale === 'ar'
                ? sectionBanner.titleAr || sectionBanner.titleEn
                : sectionBanner.titleEn;
            const subtitle =
              locale === 'ar'
                ? sectionBanner.subtitleAr || sectionBanner.subtitleEn
                : sectionBanner.subtitleEn;
            const badge =
              locale === 'ar'
                ? sectionBanner.badgeAr || sectionBanner.badgeEn
                : sectionBanner.badgeEn;
            const cta =
              locale === 'ar' ? sectionBanner.ctaAr || sectionBanner.ctaEn : sectionBanner.ctaEn;

            return (
              <section key={sectionBanner.id} className="max-w-[1440px] mx-auto px-4 lg:px-8">
                <div className="relative rounded-3xl overflow-hidden bg-[#0B0B0B] text-white min-h-[260px] sm:min-h-[320px] flex items-center border border-[#C69A45]/40 shadow-xl group">
                  <img
                    src={sectionBanner.imageUrl}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"
                  />
                  <div
                    className={`absolute inset-0 ${
                      isRtl
                        ? 'bg-gradient-to-l from-[#080808]/95 via-[#080808]/75 to-transparent'
                        : 'bg-gradient-to-r from-[#080808]/95 via-[#080808]/75 to-transparent'
                    }`}
                  />
                  <div className="relative z-10 p-7 sm:p-12 lg:p-14 max-w-2xl space-y-4">
                    {badge && (
                      <span className="inline-flex items-center px-4 py-1.5 rounded-full border border-[#C69A45]/60 bg-[#101010]/80 text-[#F4D48A] text-xs font-extrabold tracking-wider">
                        {badge}
                      </span>
                    )}
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                      <span className="gold-text-gradient">{title}</span>
                    </h2>
                    {subtitle && (
                      <p className="text-sm sm:text-base lg:text-lg text-[#E2DDD4] leading-relaxed max-w-xl">
                        {subtitle}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigate(resolveBannerRoute(sectionBanner.ctaLink))}
                      className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm sm:text-base px-7 py-3.5 rounded-full inline-flex items-center gap-2 shadow-lg cursor-pointer"
                    >
                      <span>{cta}</span>
                      <DirArrow className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      );
    }

    if (sec.id === 'showcase_tabs') {
      return (
        <section key="showcase_tabs" className="max-w-[1440px] mx-auto px-4 lg:px-8 mt-14 sm:mt-16">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-1.5 sm:gap-2 bg-white p-1.5 rounded-2xl border border-[#E8E3DA] shadow-xs max-w-full overflow-x-auto">
              {[
                { id: 'bestsellers', label: t.home.bestSellersTitle },
                { id: 'new', label: t.home.newArrivalsTitle },
                { id: 'deals', label: t.home.specialOffersTitle },
                { id: 'recommended', label: t.home.recommendedTitle },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShowcaseTab(tab.id as typeof showcaseTab)}
                  className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                    showcaseTab === tab.id
                      ? 'gold-gradient text-[#101010] shadow-xs'
                      : 'text-[#555555] hover:text-[#101010]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'products' })}
              className="text-sm sm:text-base font-extrabold text-[#A47924] hover:text-[#101010] flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.home.viewAllProducts}</span>
              <DirArrow className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {showcaseProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                discountStyle="minus"
                onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      );
    }

    if (sec.id === 'recently_viewed') {
      if (recentProducts.length === 0) return null;
      return (
        <section key="recently_viewed" className="max-w-[1440px] mx-auto px-4 lg:px-8 mt-14 sm:mt-16">
          <div className="ps-4 border-s-[4px] border-[#C69A45] mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              {t.home.recentlyViewedTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {recentProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                discountStyle="minus"
                onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  const heroHeading = activeHeroBanner
    ? splitHeroHeading(
        locale === 'ar' ? activeHeroBanner.titleAr || activeHeroBanner.titleEn : activeHeroBanner.titleEn,
      )
    : null;

  return (
    <div className="pb-16">
      {/* D. Dynamic Cinematic Hero Slider (Managed from Admin -> Banners) */}
      {activeHeroBanner && heroHeading && (
        <section className="relative bg-[#080808] text-white overflow-hidden">
          <div className="relative min-h-[420px] sm:min-h-[530px] lg:min-h-[620px] max-w-[1600px] mx-auto flex items-center">
            <img
              src={activeHeroBanner.imageUrl}
              alt={activeHeroBanner.titleEn}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-90 transition-all duration-500"
            />
            <div
              className={`absolute inset-0 ${
                isRtl
                  ? 'bg-gradient-to-l from-[#080808]/95 via-[#080808]/70 to-transparent'
                  : 'bg-gradient-to-r from-[#080808]/95 via-[#080808]/68 to-transparent'
              }`}
            />

            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-14 py-14 sm:py-20">
              <div className="max-w-2xl">
                {(activeHeroBanner.badgeEn || activeHeroBanner.badgeAr) && (
                  <div className="inline-flex items-center px-4 py-1.5 sm:py-2 rounded-full border border-[#C69A45]/60 bg-[#101010]/75 text-[#F4D48A] text-xs sm:text-sm font-bold tracking-widest mb-5 sm:mb-6">
                    {locale === 'ar'
                      ? activeHeroBanner.badgeAr || activeHeroBanner.badgeEn
                      : activeHeroBanner.badgeEn}
                  </div>
                )}

                <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-white">
                  <span className="block">{heroHeading.line1}</span>
                  {heroHeading.line2 && (
                    <span className="block gold-text-gradient mt-1.5">{heroHeading.line2}</span>
                  )}
                </h1>

                {(activeHeroBanner.subtitleEn || activeHeroBanner.subtitleAr) && (
                  <p className="mt-4 sm:mt-5 text-sm sm:text-lg text-[#E2DDD4] max-w-lg leading-relaxed">
                    {locale === 'ar'
                      ? activeHeroBanner.subtitleAr || activeHeroBanner.subtitleEn
                      : activeHeroBanner.subtitleEn}
                  </p>
                )}

                <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate(resolveBannerRoute(activeHeroBanner.ctaLink))}
                    className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm sm:text-base px-6 sm:px-8 py-3.5 sm:py-4 rounded-full flex items-center gap-2.5 shadow-lg gold-border-glow cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <span>
                      {locale === 'ar'
                        ? activeHeroBanner.ctaAr || activeHeroBanner.ctaEn
                        : activeHeroBanner.ctaEn}
                    </span>
                    <DirArrow className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    className="px-6 sm:px-7 py-3.5 sm:py-4 rounded-full border border-[#C69A45]/75 bg-[#101010]/75 hover:bg-[#C69A45]/15 text-white font-bold text-sm sm:text-base flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 text-[#E5B653] fill-[#E5B653]" />
                    <span>{t.hero.watchVideo}</span>
                  </button>
                </div>
              </div>
            </div>

            {heroBanners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() =>
                    setHeroSlide((s) => (s - 1 + heroBanners.length) % heroBanners.length)
                  }
                  className="hidden sm:flex absolute start-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/55 border border-[#C69A45]/40 text-white hover:border-[#E5B653] items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setHeroSlide((s) => (s + 1) % heroBanners.length)}
                  className="hidden sm:flex absolute end-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/55 border border-[#C69A45]/40 text-white hover:border-[#E5B653] items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
                  {heroBanners.map((hb, idx) => (
                    <button
                      key={hb.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setHeroSlide(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        activeSlideIdx === idx
                          ? 'w-8 bg-[#E5B653]'
                          : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Dynamic Ordered Homepage Sections */}
      {sectionOrder.map((sec) => renderSection(sec))}

      {/* Brand Video / Story Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#101010] text-white border border-[#C69A45]/40 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-display font-bold text-sm gold-text-gradient">
                {t.hero.videoTitle}
              </span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-video bg-black">
              <img
                src={activeHeroBanner?.imageUrl || ASSETS.heroShowcase}
                alt="CHILLROX Brand Film"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-6">
                <img
                  src={ASSETS.logo}
                  alt="CHILLROX"
                  className="w-14 h-14 rounded-xl mb-3 border border-[#C69A45]"
                />
                <h3 className="font-display text-xl font-extrabold text-white">{t.hero.videoTitle}</h3>
                <p className="text-xs text-[#D5CFC3] mt-1.5 leading-relaxed">{t.hero.videoDesc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    onNavigate({ view: 'products' });
                  }}
                  className="mt-4 self-start gold-gradient text-[#101010] font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer"
                >
                  {t.hero.exploreNow}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
