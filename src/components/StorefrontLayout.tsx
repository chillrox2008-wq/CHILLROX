import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Globe,
  Headphones,
  Heart,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  PackageSearch,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Tag,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { ASSETS, CURRENCY_RATES } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, CurrencyCode } from '../types/chillrox';
import { ProductVisual } from './ProductVisual';

interface StorefrontLayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export const StorefrontLayout: React.FC<StorefrontLayoutProps> = ({
  currentRoute,
  onNavigate,
  children,
}) => {
  const { locale, setLocale, currency, setCurrency, t, formatPrice } = useLocale();
  const { cartCount, wishlist, showToast } = useCart();
  const { products, categories, staffUser, logoutStaff } = useStore();

  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [allCatOpen, setAllCatOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [dealsDropdownOpen, setDealsDropdownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const searchSuggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.nameEn.toLowerCase().includes(q) ||
          p.nameAr.includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [products, searchText]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onNavigate({ view: 'products', search: searchText.trim() });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast(
        locale === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Please enter a valid email address',
        'error',
      );
      return;
    }
    setNewsletterEmail('');
    showToast(t.newsletter.success, 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#101010] text-[15px] sm:text-base overflow-x-hidden">
      {/* A. Black Announcement Bar (Enlarged Typography & Currency Selector) */}
      <div className="bg-[#080808] text-white text-xs sm:text-[13px] border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-8 min-h-11 py-1.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <span className="flex items-center gap-1.5 sm:gap-2 truncate font-medium">
              <Truck className="w-4 h-4 text-[#E5B653] shrink-0" />
              <span className="truncate">{t.announcement.freeShipping}</span>
            </span>
            <span className="hidden sm:inline text-white/20">|</span>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'products', dealsOnly: true })}
              className="hidden sm:flex items-center gap-2 whitespace-nowrap hover:text-[#F4D48A] transition-colors cursor-pointer font-medium"
            >
              <Tag className="w-4 h-4 text-[#E5B653] shrink-0" />
              <span>{t.announcement.specialOffer}</span>
            </button>
            <span className="hidden md:inline text-white/20">|</span>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'contact' })}
              className="hidden md:flex items-center gap-2 whitespace-nowrap hover:text-[#F4D48A] transition-colors cursor-pointer font-medium"
            >
              <Headphones className="w-4 h-4 text-[#E5B653] shrink-0" />
              <span>{t.announcement.support}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#E5B653]" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as 'en' | 'ar')}
                className="bg-transparent text-white text-xs sm:text-[13px] font-bold focus:outline-none cursor-pointer"
              >
                <option value="en" className="bg-[#101010] text-white">
                  English
                </option>
                <option value="ar" className="bg-[#101010] text-white">
                  العربية
                </option>
              </select>
            </div>
            <span className="text-white/20">|</span>
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-[#F4D48A] text-xs sm:text-[13px] font-bold focus:outline-none cursor-pointer"
            >
              {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code} className="bg-[#101010] text-white">
                  {locale === 'ar' ? CURRENCY_RATES[code].labelAr : CURRENCY_RATES[code].labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* B. Sticky Dark Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#101010] text-white border-b border-[#C69A45]/25 shadow-xl">
        <div
          className="relative"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 18% 0%, rgba(229,182,83,0.14), transparent 45%), radial-gradient(ellipse at 86% 100%, rgba(198,154,69,0.12), transparent 40%)',
          }}
        >
          <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Zone */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 rounded-xl border border-white/15 text-white hover:border-[#E5B653] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="flex items-center gap-2.5 sm:gap-3 text-start cursor-pointer group"
              >
                <img
                  src={ASSETS.logo}
                  alt="CHILLROX Lion Logo"
                  className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl object-cover border border-[#C69A45]/60 shadow-md"
                />
                <div>
                  <div className="font-display text-lg sm:text-2xl font-extrabold tracking-wider gold-text-gradient leading-none">
                    CHILLROX
                  </div>
                  <div className="hidden xs:block text-[11px] sm:text-xs text-[#E5B653]/95 tracking-wide mt-0.5 sm:mt-1 font-medium">
                    {t.brand.tagline}
                  </div>
                </div>
              </button>
            </div>

            {/* Center Search Field */}
            <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-2xl relative">
              <div className="flex items-center bg-white rounded-full overflow-hidden shadow-inner border border-[#E8E3DA]">
                <input
                  type="text"
                  value={searchText}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t.header.searchPlaceholder}
                  className="flex-1 bg-transparent px-6 py-3 text-sm sm:text-base text-[#101010] placeholder:text-[#777777] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="gold-gradient gold-gradient-hover text-[#101010] px-6 py-3 flex items-center justify-center cursor-pointer transition-all"
                >
                  <Search className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {searchFocused && searchSuggestions.length > 0 && (
                <div className="absolute top-full mt-2 start-0 end-0 bg-white text-[#101010] rounded-2xl shadow-2xl border border-[#E8E3DA] overflow-hidden z-50">
                  {searchSuggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onMouseDown={() => {
                        setSearchFocused(false);
                        onNavigate({ view: 'product', slug: p.slug });
                      }}
                      className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F7F6F2] text-start border-b border-[#F2EFE8] last:border-none cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-lg bg-[#FAF9F6] p-1 shrink-0">
                        <ProductVisual visual={p.imageUrl} alt={p.nameEn} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold truncate">
                          {locale === 'ar' ? p.nameAr : p.nameEn}
                        </div>
                        <div className="text-xs text-[#777777]">{p.brand}</div>
                      </div>
                      <div className="text-sm font-extrabold text-[#A47924] tabular-nums">
                        {formatPrice(p.price)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Right Actions: Prominent Track Orders Button, Staff Portal, Wishlist, Cart */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              {/* Top-Bar Track Order Button */}
              <button
                type="button"
                onClick={() => onNavigate({ view: 'track' })}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full border text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  currentRoute.view === 'track'
                    ? 'gold-gradient text-[#101010] border-[#E5B653] shadow-md'
                    : 'bg-white/10 border-[#C69A45]/50 text-[#F4D48A] hover:bg-[#C69A45] hover:text-[#101010]'
                }`}
              >
                <PackageSearch className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t.header.trackOrders}</span>
              </button>

              {/* Staff / Admin Portal Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-bold text-white hover:text-[#F4D48A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {staffUser ? (
                    <UserCheck className="w-4 h-4 text-[#E5B653]" />
                  ) : (
                    <LogIn className="w-4 h-4 text-[#E5B653]" />
                  )}
                  <span className="hidden md:inline max-w-[125px] truncate">
                    {staffUser ? staffUser.name : t.header.account}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#B8B8B8]" />
                </button>

                {accountOpen && (
                  <div
                    onMouseLeave={() => setAccountOpen(false)}
                    className="absolute end-0 top-full mt-2.5 w-64 bg-[#141414] border border-[#C69A45]/40 rounded-2xl shadow-2xl py-2 z-50 text-white"
                  >
                    {staffUser ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-white/10">
                          <div className="text-sm font-extrabold text-[#F4D48A] truncate">{staffUser.name}</div>
                          <div className="text-xs text-[#B8B8B8] tabular-nums">{staffUser.phone}</div>
                        </div>
                        {staffUser.role !== 'customer' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setAccountOpen(false);
                              onNavigate({ view: 'admin', section: 'dashboard' });
                            }}
                            className="w-full px-4 py-3 text-sm font-bold flex items-center gap-2.5 bg-[#C69A45]/20 text-[#F4D48A] hover:bg-[#C69A45]/30 text-start cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4 text-[#E5B653]" />
                            <span>{t.header.adminDashboard}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setAccountOpen(false);
                              onNavigate({ view: 'account', tab: 'wishlist' });
                            }}
                            className="w-full px-4 py-3 text-sm font-bold flex items-center gap-2.5 bg-[#C69A45]/20 text-[#F4D48A] hover:bg-[#C69A45]/30 text-start cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4 text-[#E5B653]" />
                            <span>{t.header.myAccount}</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onNavigate({ view: 'auth', mode: 'login' });
                          }}
                          className="w-full px-4 py-3 text-sm font-bold flex items-center gap-2.5 bg-[#C69A45]/20 text-[#F4D48A] hover:bg-[#C69A45]/30 text-start cursor-pointer"
                        >
                          <LogIn className="w-4 h-4 text-[#E5B653]" />
                          <span>{t.header.signIn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onNavigate({ view: 'auth', mode: 'register' });
                          }}
                          className="w-full px-4 py-3 text-sm font-medium flex items-center gap-2.5 hover:bg-white/10 text-start cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#E5B653]" />
                          <span>{t.header.createAccount}</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onNavigate({ view: 'track' });
                      }}
                      className="w-full px-4 py-3 text-sm font-medium flex items-center gap-2.5 hover:bg-white/10 text-start cursor-pointer"
                    >
                      <PackageSearch className="w-4 h-4 text-[#E5B653]" />
                      <span>{t.header.trackOrders}</span>
                    </button>

                    {staffUser && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          logoutStaff();
                          showToast(locale === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'info');
                        }}
                        className="w-full px-4 py-3 text-sm font-semibold text-red-400 hover:bg-white/10 text-start border-t border-white/10 mt-1 cursor-pointer"
                      >
                        {t.header.signOut}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Wishlist */}
              <button
                type="button"
                onClick={() => onNavigate({ view: 'account', tab: 'wishlist' })}
                className="relative flex flex-col items-center text-xs text-white/90 hover:text-[#F4D48A] transition-colors cursor-pointer"
              >
                <div className="relative">
                  <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="absolute -top-1.5 -end-2.5 min-w-[19px] h-[19px] px-1 rounded-full gold-gradient text-[#101010] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                </div>
                <span className="hidden sm:inline mt-0.5 font-medium">{t.header.wishlist}</span>
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={() => onNavigate({ view: 'cart' })}
                className="relative flex flex-col items-center text-xs text-white/90 hover:text-[#F4D48A] transition-colors cursor-pointer"
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="absolute -top-1.5 -end-2.5 min-w-[19px] h-[19px] px-1 rounded-full gold-gradient text-[#101010] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                </div>
                <span className="hidden sm:inline mt-0.5 font-medium">{t.header.cart}</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <form onSubmit={handleSearchSubmit} className="md:hidden px-4 pb-3.5">
            <div className="flex items-center bg-white rounded-full overflow-hidden">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.header.searchPlaceholder}
                className="flex-1 bg-transparent px-4 py-2.5 text-sm text-[#101010] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="gold-gradient text-[#101010] px-4 py-2.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* C. Main Navigation Strip (Taller & Bolder Typography) */}
        <nav className="bg-[#0B0B0B] border-t border-white/10 hidden lg:block">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-14 flex items-center justify-between gap-6">
            <div className="flex items-center gap-7">
              {/* All Categories Gold Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAllCatOpen((v) => !v)}
                  className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm px-5 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Menu className="w-4 h-4" />
                  <span>{t.nav.allCategories}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {allCatOpen && (
                  <div
                    onMouseLeave={() => setAllCatOpen(false)}
                    className="absolute start-0 top-full mt-2 w-64 bg-[#141414] border border-[#C69A45]/35 rounded-2xl shadow-2xl py-2 z-50"
                  >
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setAllCatOpen(false);
                          onNavigate({ view: 'products', category: cat.slug });
                        }}
                        className="w-full px-4 py-2.5 text-sm font-medium text-white/90 hover:bg-[#C69A45]/20 hover:text-[#F4D48A] text-start flex items-center justify-between cursor-pointer"
                      >
                        <span>{locale === 'ar' ? cat.nameAr : cat.nameEn}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Navigation Links */}
              <div className="flex items-center gap-7 text-[15px] font-semibold">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'home' })}
                  className={`py-3.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    currentRoute.view === 'home'
                      ? 'border-[#E5B653] text-[#F4D48A] font-bold'
                      : 'border-transparent text-white/90 hover:text-[#F4D48A]'
                  }`}
                >
                  {t.nav.home}
                </button>

                <div
                  className="relative"
                  onMouseEnter={() => setCatDropdownOpen(true)}
                  onMouseLeave={() => setCatDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'products' })}
                    className={`py-3.5 border-b-2 flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                      currentRoute.view === 'products' && !currentRoute.dealsOnly
                        ? 'border-[#E5B653] text-[#F4D48A] font-bold'
                        : 'border-transparent text-white/90 hover:text-[#F4D48A]'
                    }`}
                  >
                    <span>{t.nav.categories}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {catDropdownOpen && (
                    <div className="absolute start-0 top-full w-60 bg-[#141414] border border-[#C69A45]/35 rounded-2xl shadow-2xl py-2 z-50">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCatDropdownOpen(false);
                            onNavigate({ view: 'products', category: cat.slug });
                          }}
                          className="w-full px-4 py-2.5 text-sm text-white/90 hover:bg-[#C69A45]/20 hover:text-[#F4D48A] text-start cursor-pointer"
                        >
                          {locale === 'ar' ? cat.nameAr : cat.nameEn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className="relative"
                  onMouseEnter={() => setDealsDropdownOpen(true)}
                  onMouseLeave={() => setDealsDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'products', dealsOnly: true })}
                    className={`py-3.5 border-b-2 flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                      currentRoute.view === 'products' && currentRoute.dealsOnly
                        ? 'border-[#E5B653] text-[#F4D48A] font-bold'
                        : 'border-transparent text-white/90 hover:text-[#F4D48A]'
                    }`}
                  >
                    <span>{t.nav.deals}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {dealsDropdownOpen && (
                    <div className="absolute start-0 top-full w-56 bg-[#141414] border border-[#C69A45]/35 rounded-2xl shadow-2xl py-2 z-50">
                      <button
                        type="button"
                        onClick={() => {
                          setDealsDropdownOpen(false);
                          onNavigate({ view: 'products', dealsOnly: true });
                        }}
                        className="w-full px-4 py-2.5 text-sm text-white/90 hover:bg-[#C69A45]/20 text-start cursor-pointer"
                      >
                        {t.announcement.specialOffer}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDealsDropdownOpen(false);
                          onNavigate({ view: 'products', category: 'gaming', dealsOnly: true });
                        }}
                        className="w-full px-4 py-2.5 text-sm text-white/90 hover:bg-[#C69A45]/20 text-start cursor-pointer"
                      >
                        {t.home.gamingCollection}
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'products', badge: 'new' })}
                  className="py-3.5 border-b-2 border-transparent text-white/90 hover:text-[#F4D48A] whitespace-nowrap cursor-pointer"
                >
                  {t.nav.newArrivals}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'products', badge: 'bestseller' })}
                  className="py-3.5 border-b-2 border-transparent text-white/90 hover:text-[#F4D48A] whitespace-nowrap cursor-pointer"
                >
                  {t.nav.bestSellers}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'about' })}
                  className={`py-3.5 border-b-2 whitespace-nowrap cursor-pointer ${
                    currentRoute.view === 'about'
                      ? 'border-[#E5B653] text-[#F4D48A] font-bold'
                      : 'border-transparent text-white/90 hover:text-[#F4D48A]'
                  }`}
                >
                  {t.nav.about}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'contact' })}
                  className={`py-3.5 border-b-2 whitespace-nowrap cursor-pointer ${
                    currentRoute.view === 'contact'
                      ? 'border-[#E5B653] text-[#F4D48A] font-bold'
                      : 'border-transparent text-white/90 hover:text-[#F4D48A]'
                  }`}
                >
                  {t.nav.contact}
                </button>
              </div>
            </div>

            {/* Right Nav Quick Actions: Track Orders + Admin Login */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'track' })}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentRoute.view === 'track'
                    ? 'text-[#101010] gold-gradient'
                    : 'text-[#F4D48A] hover:bg-white/10'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>{t.nav.trackOrder}</span>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#101010] text-white h-full p-6 flex flex-col justify-between z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="font-display font-extrabold text-xl gold-text-gradient">CHILLROX</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-lg border border-white/15"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-5 space-y-1.5">
                {[
                  { label: t.nav.home, route: { view: 'home' } as AppRoute },
                  { label: t.nav.trackOrder, route: { view: 'track' } as AppRoute },
                  { label: t.nav.categories, route: { view: 'products' } as AppRoute },
                  { label: t.nav.deals, route: { view: 'products', dealsOnly: true } as AppRoute },
                  { label: t.nav.newArrivals, route: { view: 'products', badge: 'new' } as AppRoute },
                  { label: t.nav.bestSellers, route: { view: 'products', badge: 'bestseller' } as AppRoute },
                  {
                    label: staffUser ? t.header.adminDashboard : t.header.signIn,
                    route: staffUser
                      ? ({ view: 'admin', section: 'dashboard' } as AppRoute)
                      : ({ view: 'auth', mode: 'login' } as AppRoute),
                  },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate(item.route);
                    }}
                    className="w-full px-3.5 py-3 rounded-xl text-base font-semibold text-start hover:bg-white/10 text-white/95"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-4 border-t border-white/10 text-sm text-[#777777]">{t.brand.copyright}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Benefits Strip */}
      <section className="bg-[#FAF9F6] border-t border-[#E8E3DA] py-8">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {[
            { icon: ShieldCheck, title: t.benefits.securePayment, sub: t.benefits.securePaymentSub },
            { icon: Truck, title: t.benefits.fastDelivery, sub: t.benefits.fastDeliverySub },
            { icon: RotateCcw, title: t.benefits.easyReturns, sub: t.benefits.easyReturnsSub },
            { icon: Headphones, title: t.benefits.support247, sub: t.benefits.support247Sub },
          ].map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F4D48A]/25 border border-[#C69A45]/40 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-[#A47924]" />
                </div>
                <div>
                  <div className="text-sm sm:text-base font-extrabold text-[#101010]">{b.title}</div>
                  <div className="text-xs sm:text-sm text-[#777777]">{b.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dark Luxury Footer */}
      <footer className="bg-[#080808] text-white border-t border-[#C69A45]/30">
        {/* Newsletter Top Band */}
        <div className="border-b border-white/10 bg-gradient-to-r from-[#0B0B0B] via-[#15120C] to-[#0B0B0B]">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3.5 shrink-0">
              <img
                src={ASSETS.logo}
                alt="CHILLROX"
                className="w-12 h-12 rounded-xl object-cover border border-[#C69A45]/45"
              />
              <div>
                <div className="font-display font-extrabold text-xl gold-text-gradient">CHILLROX</div>
                <div className="text-xs text-[#B8B8B8]">{t.brand.tagline}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border border-[#C69A45]/40 bg-[#C69A45]/10 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#E5B653]" />
              </div>
              <div>
                <div className="text-base font-bold text-white">{t.newsletter.title}</div>
                <div className="text-sm text-[#B8B8B8]">{t.newsletter.subtitle}</div>
              </div>
            </div>

            <form
              onSubmit={handleNewsletter}
              className="w-full lg:w-auto flex items-stretch bg-white rounded-xl overflow-hidden max-w-md border border-[#E8E3DA]"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={t.newsletter.placeholder}
                className="flex-1 min-w-0 px-3.5 sm:px-4 py-3 text-sm text-[#101010] focus:outline-none"
              />
              <button
                type="submit"
                className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm px-4 sm:px-6 py-3 cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.newsletter.subscribe}
              </button>
            </form>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm text-[#B8B8B8] me-1">{t.footer.followUs}</span>
              {['f', 'X', 'YT', 'IG', 'TT'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => showToast(`CHILLROX ${s}`, 'info')}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C69A45] hover:text-[#101010] text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Links & Payments */}
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <h4 className="font-bold text-white text-base mb-4">{t.footer.customerService}</h4>
            <ul className="space-y-2.5 text-[#B8B8B8]">
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'contact' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.helpCenter}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'track' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.trackOrder}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.returnsRefunds}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'contact' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.contactUs}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-base mb-4">{t.footer.aboutChillrox}</h4>
            <ul className="space-y-2.5 text-[#B8B8B8]">
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.ourStory}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      staffUser
                        ? { view: 'admin', section: 'dashboard' }
                        : { view: 'auth', mode: 'login' },
                    )
                  }
                  className="hover:text-[#F4D48A] cursor-pointer"
                >
                  {t.header.adminDashboard}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-base mb-4">{t.footer.shopConfidence}</h4>
            <ul className="space-y-2.5 text-[#B8B8B8]">
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.securePayment}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.privacyPolicy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.termsConditions}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#F4D48A] cursor-pointer">
                  {t.footer.shippingInfo}
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-end items-start md:items-end gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {['VISA', 'Mastercard', 'PayPal', 'Apple Pay', locale === 'ar' ? 'الدفع عند الاستلام' : 'COD'].map((pm) => (
                <span
                  key={pm}
                  className="px-3 py-1.5 rounded bg-white/10 border border-white/15 text-xs font-bold text-white/90"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#777777]">
            <span>{t.brand.copyright}</span>
            <span className="text-[#B8B8B8] font-medium">
              {locale === 'ar'
                ? 'تم التطوير بواسطة ياسين صبري العوامي'
                : 'Developed by Yassin Sabry El-Awamy'}
            </span>
            <span className="flex items-center gap-2 text-[#E5B653] font-semibold">
              <img src={ASSETS.logo} alt="" className="w-5 h-5 rounded object-cover" />
              {t.brand.tagline}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
