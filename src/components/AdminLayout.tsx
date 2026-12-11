import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Home,
  LayoutGrid,
  LogOut,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  MonitorPlay,
  PackageCheck,
  Percent,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AdminSection, AppRoute } from '../types/chillrox';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export function canAccessAdminSection(
  section: AdminSection,
  role?: string | null,
  perms?: Record<string, boolean>,
): boolean {
  if (role === 'super_admin') return true;
  const p = perms || {};
  switch (section) {
    case 'dashboard':
      return true;
    case 'products':
    case 'categories':
    case 'reviews':
      return Boolean(p.products);
    case 'orders':
    case 'payments':
      return Boolean(p.orders);
    case 'customers':
      return Boolean(p.customers);
    case 'inventory':
      return Boolean(p.inventory);
    case 'discounts':
    case 'coupons':
      return Boolean(p.promotions);
    case 'analytics':
      return Boolean(p.analytics);
    case 'users':
      return Boolean(p.users);
    case 'shipping':
    case 'banners':
    case 'settings':
      return Boolean(p.settings);
    default:
      return false;
  }
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSelectSection,
  onNavigate,
  children,
}) => {
  const { locale, setLocale, t } = useLocale();
  const { orders, products, customers, staffUser, staffPermissions, logoutStaff } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [upgradeModal, setUpgradeModal] = useState(false);

  const pendingOrdersCount = orders.filter(
    (o) => o.fulfillmentStatus === 'pending' || o.fulfillmentStatus === 'processing',
  ).length;
  const lowStockItems = products.filter((p) => p.stock <= 15);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const allMenuItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: t.admin.menu.dashboard, icon: Home },
    { id: 'products', label: t.admin.menu.products, icon: ShoppingBag },
    { id: 'categories', label: t.admin.menu.categories, icon: LayoutGrid },
    { id: 'orders', label: t.admin.menu.orders, icon: ShoppingCart, badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined },
    { id: 'customers', label: t.admin.menu.customers, icon: Users },
    { id: 'inventory', label: t.admin.menu.inventory, icon: PackageCheck },
    { id: 'discounts', label: t.admin.menu.discounts, icon: Tag },
    { id: 'coupons', label: t.admin.menu.coupons, icon: Percent },
    { id: 'shipping', label: t.admin.menu.shipping, icon: Truck },
    { id: 'payments', label: t.admin.menu.payments, icon: CreditCard },
    { id: 'reviews', label: t.admin.menu.reviews, icon: MessageSquare },
    { id: 'banners', label: t.admin.menu.banners, icon: MonitorPlay },
    { id: 'analytics', label: t.admin.menu.analytics, icon: BarChart3 },
    { id: 'users', label: t.admin.menu.users, icon: ShieldCheck },
    { id: 'settings', label: t.admin.menu.settings, icon: Settings },
  ];

  const menuItems = useMemo(
    () =>
      allMenuItems.filter((item) =>
        canAccessAdminSection(item.id, staffUser?.role, staffPermissions),
      ),
    [allMenuItems, staffUser?.role, staffPermissions],
  );

  const globalResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: menuItems.slice(0, 5), prods: [], ords: [] };
    return {
      pages: menuItems.filter((m) => m.label.toLowerCase().includes(q)).slice(0, 4),
      prods: products.filter((p) => p.nameEn.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)).slice(0, 4),
      ords: orders.filter((o) => o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [searchQuery, products, orders, menuItems]);

  const roleLabel = (staffUser?.role || 'super_admin').replace('_', ' ');

  const sidebarContent = (
    <div className="min-h-full flex flex-col bg-[#080808] text-white relative select-none">
      {/* Subtle Lion Texture Watermark on Sidebar Bottom */}
      <img
        src={ASSETS.adminLionBanner}
        alt=""
        className="pointer-events-none absolute bottom-0 inset-x-0 h-72 object-cover opacity-15 mix-blend-screen"
      />

      {/* Top CHILLROX Brand */}
      <div className="relative z-10 px-5 pt-6 pb-5 flex flex-col items-center text-center border-b border-white/10">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="flex flex-col items-center cursor-pointer group"
        >
          <img
            src={ASSETS.logo}
            alt="CHILLROX"
            className="w-16 h-16 rounded-xl object-cover border border-[#C69A45]/50 shadow-lg mb-2.5"
          />
          <div className="font-display text-xl font-extrabold tracking-widest gold-text-gradient leading-none">
            CHILLROX
          </div>
          <div className="text-xs text-[#E5B653]/90 mt-1">{t.brand.tagline}</div>
        </button>
      </div>

      {/* Menu Links */}
      <nav className="relative z-10 flex-1 px-3.5 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                setMobileOpen(false);
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm flex items-center justify-between transition-all cursor-pointer ${
                active
                  ? 'gold-gradient text-[#101010] font-bold shadow-md'
                  : 'text-[#D5CFC3] hover:bg-white/10 hover:text-white font-medium'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#101010]' : 'text-[#B8B8B8]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-extrabold tabular-nums ${
                    active ? 'bg-[#101010] text-[#F4D48A]' : 'gold-gradient text-[#101010]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Upgrade Card & Copyright */}
      <div className="relative z-10 p-3.5 border-t border-white/10 space-y-3">
        <div className="rounded-2xl bg-gradient-to-br from-[#1A160D] to-[#0D0D0D] border border-[#C69A45]/35 p-3.5">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#C69A45]/20 border border-[#C69A45]/50 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-[#E5B653]" />
            </div>
            <div>
              <div className="text-xs font-bold text-white leading-tight">{t.admin.upgradeTitle}</div>
              <div className="text-[11px] text-[#B8B8B8] mt-0.5 leading-snug">{t.admin.upgradeDesc}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUpgradeModal(true)}
            className="mt-3 w-full gold-gradient gold-gradient-hover text-[#101010] font-bold text-xs py-2 rounded-full cursor-pointer"
          >
            {t.admin.upgradeBtn} →
          </button>
        </div>
        <div className="text-[11px] text-center text-[#777777]">{t.brand.copyright}</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F6F2] text-[#101010] overflow-x-hidden">
      {/* Desktop Sidebar (Full Page Height) */}
      <aside className="hidden lg:block w-[260px] shrink-0 self-stretch min-h-screen bg-[#080808] shadow-xl z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative w-[265px] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 bg-[#F7F6F2]/95 backdrop-blur-xs border-b border-[#E8E3DA] px-3 sm:px-4 lg:px-7 py-3 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-xl bg-white border border-[#E8E3DA] text-[#101010] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full bg-white border border-[#E8E3DA] hover:border-[#C69A45] rounded-full px-4 py-2.5 flex items-center justify-between text-sm text-[#777777] shadow-2xs cursor-pointer transition-colors"
            >
              <span className="truncate">{t.admin.searchPlaceholder}</span>
              <Search className="w-4 h-4 text-[#101010] shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101010] text-[#F4D48A] text-sm font-bold hover:bg-[#242424] cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{t.admin.backToStore}</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#C69A45] cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#101010]" />
                <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {Math.max(3, lowStockItems.length)}
                </span>
              </button>
              {notifOpen && (
                <div
                  onMouseLeave={() => setNotifOpen(false)}
                  className="absolute end-0 top-full mt-2 w-72 bg-white rounded-2xl border border-[#E8E3DA] shadow-xl p-3.5 z-40 text-sm space-y-2"
                >
                  <div className="font-bold text-[#101010] pb-1.5 border-b border-[#F0ECE4]">
                    {locale === 'ar' ? 'تنبيهات المتجر' : 'Store Alerts'}
                  </div>
                  {lowStockItems.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onSelectSection('inventory');
                      }}
                      className="w-full text-start p-2 rounded-lg hover:bg-[#FAF9F6] cursor-pointer"
                    >
                      <div className="font-semibold text-[#101010] truncate">
                        {locale === 'ar' ? item.nameAr : item.nameEn}
                      </div>
                      <div className="text-xs text-red-600">
                        {locale === 'ar' ? `متبقي ${item.stock} فقط في المخزون` : `Only ${item.stock} left in stock`}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle Fullscreen"
              className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#E8E3DA] items-center justify-center hover:border-[#C69A45] cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-white border border-[#E8E3DA] rounded-full px-3.5 py-2 text-sm font-semibold">
              <Globe className="w-4 h-4 text-[#101010]" />
              <select
                aria-label="Admin Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as 'en' | 'ar')}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </select>
            </div>

            {/* Admin Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 ps-2 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#101010] border-2 border-[#C69A45] text-[#F4D48A] font-extrabold text-sm flex items-center justify-center">
                  {staffUser?.name?.[0]?.toUpperCase() || 'A'}
                </div>
                <div className="hidden md:block text-start leading-tight">
                  <div className="text-sm font-bold text-[#101010]">
                    {locale === 'ar' && (staffUser?.name === 'Admin' || !staffUser?.name)
                      ? 'المدير'
                      : staffUser?.name || 'Admin'}
                  </div>
                  <div className="text-xs text-[#777777] capitalize">
                    {locale === 'ar' ? 'المدير العام' : roleLabel}
                  </div>
                </div>
              </button>

              {profileOpen && (
                <div
                  onMouseLeave={() => setProfileOpen(false)}
                  className="absolute end-0 top-full mt-2 w-56 bg-white rounded-xl border border-[#E8E3DA] shadow-xl py-2 z-40 text-sm"
                >
                  {canAccessAdminSection('settings', staffUser?.role, staffPermissions) && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSelectSection('settings');
                      }}
                      className="w-full px-4 py-2 text-start hover:bg-[#FAF9F6] cursor-pointer"
                    >
                      {t.admin.menu.settings}
                    </button>
                  )}
                  {canAccessAdminSection('users', staffUser?.role, staffPermissions) && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSelectSection('users');
                      }}
                      className="w-full px-4 py-2 text-start hover:bg-[#FAF9F6] cursor-pointer"
                    >
                      {t.admin.menu.users}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate({ view: 'home' });
                    }}
                    className="w-full px-4 py-2 text-start text-[#A47924] font-bold hover:bg-[#FAF9F6] border-t border-[#F0ECE4] cursor-pointer"
                  >
                    {t.admin.backToStore}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logoutStaff();
                      onNavigate({ view: 'auth', mode: 'login' });
                    }}
                    className="w-full px-4 py-2 text-start text-red-600 font-bold hover:bg-red-50 flex items-center gap-2 border-t border-[#F0ECE4] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.header.signOut}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Workspace */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-8 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      {/* Global Search Command Palette Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
          <div className="bg-white rounded-2xl border border-[#E8E3DA] max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#E8E3DA] flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[#C69A45]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.searchPlaceholder}
                className="flex-1 text-base focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded hover:bg-[#FAF9F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 max-h-80 overflow-y-auto space-y-3 text-sm">
              {globalResults.pages.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase text-[#777777] px-2 mb-1">
                    Admin Modules
                  </div>
                  {globalResults.pages.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelectSection(m.id);
                        setSearchOpen(false);
                      }}
                      className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#FAF9F6] font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span>{m.label}</span>
                      <span className="text-[#C69A45]">→</span>
                    </button>
                  ))}
                </div>
              )}
              {globalResults.prods.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase text-[#777777] px-2 mb-1">
                    Products ({customers.length} users)
                  </div>
                  {globalResults.prods.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectSection('products');
                        setSearchOpen(false);
                      }}
                      className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#FAF9F6] flex items-center justify-between cursor-pointer"
                    >
                      <span>{p.nameEn}</span>
                      <span className="text-[#777777]">{p.sku}</span>
                    </button>
                  ))}
                </div>
              )}
              {globalResults.ords.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase text-[#777777] px-2 mb-1">Orders</div>
                  {globalResults.ords.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        onSelectSection('orders');
                        setSearchOpen(false);
                      }}
                      className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#FAF9F6] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-bold">{o.orderNumber}</span>
                      <span className="text-[#777777]">{o.customerName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Plan Modal */}
      {upgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#101010] text-white border border-[#C69A45]/50 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#F4D48A] font-display font-bold text-base">
                <Crown className="w-5 h-5" />
                <span>CHILLROX Enterprise Tier</span>
              </div>
              <button type="button" onClick={() => setUpgradeModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#D5CFC3] leading-relaxed">
              Your workspace is currently running the full CHILLROX Enterprise Suite with multi-vendor readiness, real PostgreSQL persistence, and bilingual RTL/LTR analytics.
            </p>
            <button
              type="button"
              onClick={() => setUpgradeModal(false)}
              className="w-full gold-gradient text-[#101010] font-bold text-sm py-3 rounded-xl cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
