import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ASSETS } from '../data/assets';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, Product } from '../types/chillrox';

interface ProductsPageProps {
  initialCategory?: string;
  initialSearch?: string;
  dealsOnly?: boolean;
  badgeFilter?: string;
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
}

const SWATCH_COLORS = ['#101010', '#FFFFFF', '#B8B8B8', '#2563EB', '#DC2626', '#C69A45'];

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialCategory,
  initialSearch,
  dealsOnly,
  badgeFilter,
  onNavigate,
  onQuickView,
}) => {
  const { locale, isRtl, t, formatPrice } = useLocale();
  const { products, categories, banners } = useStore();
  const catalogBanner = banners.find((b) => b.placement === 'category_electronics');

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [availability, setAvailability] = useState<'all' | 'in' | 'out'>('all');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [conditionFilter, setConditionFilter] = useState<'all' | 'new' | 'refurbished'>('all');
  const [onlyDeals, setOnlyDeals] = useState<boolean>(Boolean(dealsOnly));
  const [sortBy, setSortBy] = useState<string>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const pageSize = 8;
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  // Brand counts
  const allBrands = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.brand, (map.get(p.brand) || 0) + 1);
    });
    return Array.from(map.entries()).map(([brand, count]) => ({ brand, count }));
  }, [products]);

  const displayedBrands = showAllBrands ? allBrands : allBrands.slice(0, 5);

  const filteredProducts = useMemo(() => {
    const q = (initialSearch || '').trim().toLowerCase();
    let list = products.filter((p) => {
      if (p.status !== 'active') return false;
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (q && !p.nameEn.toLowerCase().includes(q) && !p.nameAr.includes(q) && !p.brand.toLowerCase().includes(q)) {
        return false;
      }
      if (p.price > maxPrice && maxPrice < 2000) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (availability === 'in' && p.stock <= 0) return false;
      if (availability === 'out' && p.stock > 0) return false;
      if (selectedColor && !p.colors.includes(selectedColor)) return false;
      if (conditionFilter !== 'all' && p.condition !== conditionFilter) return false;
      if (onlyDeals && p.discountPercent <= 0) return false;
      if (badgeFilter === 'new' && !p.isNewArrival) return false;
      if (badgeFilter === 'bestseller' && !p.isBestSeller) return false;
      return true;
    });

    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'newest') list = [...list].sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id);
    else if (sortBy === 'bestselling') list = [...list].sort((a, b) => b.soldCount - a.soldCount);
    else list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    return list;
  }, [
    products,
    selectedCategory,
    initialSearch,
    maxPrice,
    selectedBrands,
    minRating,
    availability,
    selectedColor,
    conditionFilter,
    onlyDeals,
    badgeFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleBrand = (brand: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setMaxPrice(2000);
    setSelectedBrands([]);
    setMinRating(0);
    setAvailability('all');
    setSelectedColor('');
    setConditionFilter('all');
    setOnlyDeals(false);
    setPage(1);
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const bannerHighlight = activeCategoryObj
    ? locale === 'ar'
      ? activeCategoryObj.nameAr
      : activeCategoryObj.nameEn
    : locale === 'ar'
    ? 'المنتجات'
    : 'Electronics';

  const filterSidebarBody = (
    <div className="bg-white rounded-2xl border border-[#E8E3DA] shadow-sm overflow-hidden">
      {/* Dark Filter Header */}
      <div className="bg-[#101010] text-white px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-base font-bold">
          <Filter className="w-4 h-4 text-[#E5B653]" />
          <span>{t.catalog.filters}</span>
        </div>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-sm font-semibold text-[#E5B653] hover:text-[#F4D48A] cursor-pointer"
        >
          {t.catalog.clearAll}
        </button>
      </div>

      <div className="p-5 space-y-5 text-sm">
        {/* 1. Price Range */}
        <div>
          <h4 className="font-bold text-[#101010] mb-3">{t.catalog.priceRange}</h4>
          <input
            type="range"
            min={50}
            max={2000}
            step={50}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              setPage(1);
            }}
            className="w-full gold-range cursor-pointer"
          />
          <div className="flex items-center justify-between mt-2.5 text-xs font-bold text-[#101010] tabular-nums">
            <span>{formatPrice(0)}</span>
            <span>{maxPrice >= 2000 ? `${formatPrice(2000)}+` : formatPrice(maxPrice)}</span>
          </div>
        </div>

        {/* 2. Brand */}
        <div className="border-t border-[#F0ECE4] pt-4">
          <h4 className="font-bold text-[#101010] mb-2.5">{t.catalog.brand}</h4>
          <div className="space-y-2">
            {displayedBrands.map(({ brand, count }) => (
              <label key={brand} className="flex items-center gap-2 cursor-pointer text-[#343434]">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="rounded border-[#D5CFC3] accent-[#C69A45]"
                />
                <span className="flex-1 font-medium">{brand}</span>
                <span className="text-[#777777] tabular-nums">({count})</span>
              </label>
            ))}
          </div>
          {allBrands.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllBrands((s) => !s)}
              className="mt-2.5 text-xs font-bold text-[#A47924] hover:text-[#101010] cursor-pointer"
            >
              {showAllBrands ? `- ${t.catalog.showLess}` : `+ ${t.catalog.showMore}`}
            </button>
          )}
        </div>

        {/* 3. Rating */}
        <div className="border-t border-[#F0ECE4] pt-4">
          <h4 className="font-bold text-[#101010] mb-2.5">{t.catalog.rating}</h4>
          <div className="space-y-2">
            {[5, 4, 3].map((stars) => (
              <button
                key={stars}
                type="button"
                onClick={() => {
                  setMinRating((prev) => (prev === stars ? 0 : stars));
                  setPage(1);
                }}
                className={`w-full flex items-center gap-2 py-1.5 px-2 rounded cursor-pointer ${
                  minRating === stars ? 'bg-[#F4D48A]/25' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center gap-0.5 text-[#E5B653]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < stars ? 'fill-[#E5B653]' : 'text-[#D6D0C4]'}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#343434]">{t.catalog.andUp}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 4. Availability */}
        <div className="border-t border-[#F0ECE4] pt-4">
          <h4 className="font-bold text-[#101010] mb-2.5">{t.catalog.availability}</h4>
          <div className="space-y-2">
            {[
              { id: 'in', label: t.catalog.inStock, count: products.filter((p) => p.stock > 0).length },
              { id: 'out', label: t.catalog.outOfStock, count: products.filter((p) => p.stock <= 0).length },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availability === opt.id}
                  onChange={() => {
                    setAvailability((prev) => (prev === opt.id ? 'all' : (opt.id as 'in' | 'out')));
                    setPage(1);
                  }}
                  className="rounded border-[#D5CFC3] accent-[#C69A45]"
                />
                <span className="flex-1 font-medium text-[#343434]">{opt.label}</span>
                <span className="text-[#777777] tabular-nums">({opt.count})</span>
              </label>
            ))}
          </div>
        </div>

        {/* 5. Color Swatches */}
        <div className="border-t border-[#F0ECE4] pt-4">
          <h4 className="font-bold text-[#101010] mb-2.5">{t.catalog.color}</h4>
          <div className="flex flex-wrap items-center gap-2">
            {SWATCH_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Color ${hex}`}
                onClick={() => {
                  setSelectedColor((prev) => (prev === hex ? '' : hex));
                  setPage(1);
                }}
                style={{ backgroundColor: hex }}
                className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                  selectedColor === hex
                    ? 'ring-2 ring-offset-2 ring-[#C69A45] scale-110'
                    : 'border-[#D5CFC3]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 6. Additional Filters: Category & Condition & Deals */}
        <div className="border-t border-[#F0ECE4] pt-4 space-y-3">
          <div>
            <h4 className="font-bold text-[#101010] mb-1.5">{t.catalog.category}</h4>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-[#E8E3DA] bg-[#FAF9F6] px-2.5 py-2 text-xs font-medium focus:outline-none focus:border-[#C69A45]"
            >
              <option value="all">{t.nav.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {locale === 'ar' ? cat.nameAr : cat.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <h4 className="font-bold text-[#101010] mb-1.5">{t.catalog.condition}</h4>
            <select
              value={conditionFilter}
              onChange={(e) => {
                setConditionFilter(e.target.value as 'all' | 'new' | 'refurbished');
                setPage(1);
              }}
              className="w-full rounded-lg border border-[#E8E3DA] bg-[#FAF9F6] px-2.5 py-2 text-xs font-medium focus:outline-none focus:border-[#C69A45]"
            >
              <option value="all">{locale === 'ar' ? 'الكل' : 'All Conditions'}</option>
              <option value="new">{t.catalog.newCondition}</option>
              <option value="refurbished">{t.catalog.refurbished}</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={onlyDeals}
              onChange={(e) => {
                setOnlyDeals(e.target.checked);
                setPage(1);
              }}
              className="rounded border-[#D5CFC3] accent-[#C69A45]"
            />
            <span className="font-semibold text-[#A47924]">{t.catalog.discountOnly}</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pb-12">
      {/* A. Wide Cinematic Category Banner (Synced with Admin Banners) */}
      {(catalogBanner?.isActive ?? true) && (
        <section className="relative bg-[#0B0B0B] text-white overflow-hidden border-b border-[#C69A45]/30">
          <div className="relative min-h-[190px] sm:min-h-[240px] max-w-[1600px] mx-auto flex items-center">
            <img
              src={catalogBanner?.imageUrl || ASSETS.adminLionBanner}
              alt={bannerHighlight}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/75 to-[#080808]/80" />

            <div className="relative z-10 max-w-[1400px] w-full mx-auto px-4 lg:px-8 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
                  <span className="text-white">{t.catalog.premium} </span>
                  <span className="gold-text-gradient">{bannerHighlight}</span>
                </h1>
                <p className="text-sm sm:text-base text-[#D5CFC3] mt-2">
                  {catalogBanner
                    ? locale === 'ar'
                      ? catalogBanner.subtitleAr || t.catalog.electronicsSubtitle
                      : catalogBanner.subtitleEn || t.catalog.electronicsSubtitle
                    : t.catalog.electronicsSubtitle}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-black/60 border border-[#C69A45]/35 text-xs sm:text-sm text-white/90 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' })}
                  className="hover:text-[#F4D48A] cursor-pointer"
                >
                  {t.nav.home}
                </button>
                <span className="text-[#C69A45]">&gt;</span>
                <span className="text-[#F4D48A] font-semibold">{bannerHighlight}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* B. Main Split Layout: Sidebar Filters + Product Grid */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-8 mt-9 flex flex-col lg:flex-row gap-7 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-[280px] shrink-0 space-y-5">
          {filterSidebarBody}

          {/* Sidebar Mini Promo Card (Matching Reference 2 bottom-left) */}
          <div className="relative rounded-2xl overflow-hidden bg-[#101010] text-white border border-[#C69A45]/35 shadow-sm">
            <img
              src={ASSETS.gamingPromo}
              alt={t.catalog.specialOfferCard}
              className="w-full h-44 object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent p-5 flex flex-col justify-end">
              <div className="text-base font-extrabold text-[#F4D48A]">{t.catalog.specialOfferCard}</div>
              <div className="text-sm text-white/90">{t.catalog.saveUpTo50}</div>
              <button
                type="button"
                onClick={() => {
                  setOnlyDeals(true);
                  setPage(1);
                }}
                className="mt-3 self-start gold-gradient text-[#101010] font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <span>{t.catalog.shopDeals}</span>
                <DirArrow className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Product Grid Area */}
        <div className="flex-1 w-full">
          {/* Toolbar */}
          <div className="bg-white rounded-xl border border-[#E8E3DA] px-5 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden px-3.5 py-2.5 rounded-lg bg-[#101010] text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#E5B653]" />
                <span>{t.catalog.filters}</span>
              </button>

              <div className="flex items-center gap-1 bg-[#FAF9F6] p-1 rounded-lg border border-[#E8E3DA]">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded cursor-pointer ${
                    viewMode === 'grid' ? 'gold-gradient text-[#101010]' : 'text-[#777777]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded cursor-pointer ${
                    viewMode === 'list' ? 'gold-gradient text-[#101010]' : 'text-[#777777]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              <span className="text-sm text-[#555555] tabular-nums">
                {t.catalog.showing}{' '}
                <strong className="text-[#101010]">
                  {filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
                  {Math.min(currentPage * pageSize, filteredProducts.length)}
                </strong>{' '}
                {t.catalog.of} <strong className="text-[#101010]">{filteredProducts.length}</strong>{' '}
                {t.catalog.productsWord}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#777777]">{t.catalog.sortBy}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-[#E8E3DA] bg-[#FAF9F6] px-3.5 py-2 font-semibold text-[#101010] focus:outline-none focus:border-[#C69A45] cursor-pointer"
              >
                <option value="featured">{t.catalog.featured}</option>
                <option value="price_asc">{t.catalog.priceLowHigh}</option>
                <option value="price_desc">{t.catalog.priceHighLow}</option>
                <option value="rating">{t.catalog.bestRated}</option>
                <option value="newest">{t.catalog.newest}</option>
                <option value="bestselling">{t.catalog.bestSelling}</option>
              </select>
            </div>
          </div>

          {/* Products Grid or Empty State */}
          {paginated.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E3DA] p-12 text-center">
              <h3 className="font-display text-lg font-bold text-[#101010]">{t.catalog.noResultsTitle}</h3>
              <p className="text-xs text-[#777777] mt-1.5">{t.catalog.noResultsDesc}</p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 gold-gradient text-[#101010] font-bold text-xs px-5 py-2.5 rounded-lg cursor-pointer"
              >
                {t.catalog.clearAll}
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginated.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  discountStyle="minus"
                  layout="grid"
                  onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginated.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  discountStyle="minus"
                  layout="list"
                  onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-9 h-9 rounded-lg border border-[#E8E3DA] bg-white flex items-center justify-center disabled:opacity-40 hover:border-[#C69A45] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    className={`w-9 h-9 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                      currentPage === pNum
                        ? 'bg-[#101010] text-white shadow-sm'
                        : 'bg-white border border-[#E8E3DA] text-[#101010] hover:border-[#C69A45]'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-9 h-9 rounded-lg border border-[#E8E3DA] bg-white flex items-center justify-center disabled:opacity-40 hover:border-[#C69A45] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#F7F6F2] h-full p-4 overflow-y-auto z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display font-bold text-sm">{t.catalog.filters}</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg bg-white border border-[#E8E3DA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterSidebarBody}
          </div>
        </div>
      )}
    </div>
  );
};
