import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, ShoppingCart, Star, X } from 'lucide-react';
import { AdminLayout, canAccessAdminSection } from './components/AdminLayout';
import { ProductVisual } from './components/ProductVisual';
import { StorefrontLayout } from './components/StorefrontLayout';
import { CartProvider, useCart } from './context/CartContext';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage, AccountPage, ContactPage } from './pages/AccountSellerPages';
import { AuthSplitPage } from './pages/AuthSplitPage';
import { CartPage, CheckoutPage } from './pages/CartCheckoutPages';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import {
  AdminCategoriesView,
  AdminCustomersView,
  AdminInventoryView,
  AdminOrdersView,
  AdminProductsView,
} from './pages/admin/AdminCatalogOrdersViews';
import {
  AdminAnalyticsView,
  AdminBannersView,
  AdminCouponsView,
  AdminDiscountsView,
  AdminPaymentsView,
  AdminReviewsView,
  AdminSettingsView,
  AdminShippingView,
  AdminUsersPermissionsView,
} from './pages/admin/AdminOperationsSettingsViews';
import { AdminOverview } from './pages/admin/AdminOverview';
import type { AdminSection, AppRoute, Product } from './types/chillrox';

const ToastStack: React.FC = () => {
  const { toasts } = useCart();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 end-5 z-[60] space-y-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-[#101010] text-white border border-[#C69A45]/60 rounded-xl px-4 py-3.5 shadow-2xl flex items-center gap-3 text-sm font-semibold"
        >
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#E5B653] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-[#E5B653] shrink-0" />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};

const QuickViewModal: React.FC<{
  product: Product | null;
  onClose: () => void;
  onOpenPdp: (slug: string) => void;
}> = ({ product, onClose, onOpenPdp }) => {
  const { locale, t, formatPrice } = useLocale();
  const { addToCart, showToast } = useCart();
  if (!product) return null;

  const title = locale === 'ar' ? product.nameAr : product.nameEn;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#E8E3DA] max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <div className="bg-[#FAF9F6] p-6 flex items-center justify-center relative">
          {product.discountPercent > 0 && (
            <span className="absolute top-3 start-3 px-2.5 py-1 rounded-md text-xs font-bold bg-[#B88628] text-white tabular-nums">
              -{product.discountPercent}%
            </span>
          )}
          <div className="w-full h-56">
            <ProductVisual visual={product.imageUrl} alt={title} />
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold uppercase text-[#A47924]">{product.brand}</span>
              <button type="button" onClick={onClose} className="p-1 rounded hover:bg-[#FAF9F6] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#101010] mt-1">{title}</h3>
            <div className="flex items-center gap-1 mt-1.5 text-[#E5B653]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-[#E5B653]' : 'text-[#D6D0C4]'}`}
                />
              ))}
              <span className="text-sm text-[#777777] ms-1 tabular-nums">({product.reviewCount})</span>
            </div>
            <div className="flex items-baseline gap-2.5 mt-3 tabular-nums">
              <span className="text-2xl font-extrabold text-[#101010]">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-[#777777] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#555555] mt-3 line-clamp-3">
              {locale === 'ar' ? product.descriptionAr : product.descriptionEn}
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                addToCart(product, 1);
                showToast(`${title} — ${t.home.addedToCart}`, 'success');
                onClose();
              }}
              className="w-full gold-gradient gold-gradient-hover text-[#101010] font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{product.stock > 0 ? t.home.addToCart : t.catalog.outOfStock}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPdp(product.slug);
              }}
              className="w-full border border-[#E8E3DA] bg-[#FAF9F6] text-[#101010] font-bold text-sm py-2.5 rounded-xl cursor-pointer"
            >
              {locale === 'ar' ? 'عرض التفاصيل الكاملة' : 'View Full Details'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChillroxRouter: React.FC = () => {
  const { loading, error, refreshStore, staffUser, staffPermissions } = useStore();
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) return;
      if (hash.startsWith('admin')) {
        const sec = (hash.split('/')[1] || 'dashboard') as AdminSection;
        setRoute({ view: 'admin', section: sec });
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex flex-col">
        <div className="h-24 bg-[#101010] animate-pulse" />
        <div className="max-w-[1400px] w-full mx-auto p-6 space-y-6">
          <div className="h-96 rounded-2xl bg-[#E8E3DA]/60 animate-pulse" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-64 rounded-xl bg-white border border-[#E8E3DA] animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h2 className="font-display font-bold text-xl text-[#101010]">Unable to load CHILLROX</h2>
          <p className="text-sm text-[#777777]">{error}</p>
          <button
            type="button"
            onClick={refreshStore}
            className="gold-gradient text-[#101010] font-bold text-sm px-6 py-2.5 rounded-xl cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (route.view === 'admin') {
    if (!staffUser) {
      return (
        <StorefrontLayout currentRoute={route} onNavigate={navigate}>
          <AuthSplitPage
            initialMode="login"
            onNavigate={navigate}
            onSuccessRedirect={route}
          />
          <ToastStack />
        </StorefrontLayout>
      );
    }

    const activeSection: AdminSection = canAccessAdminSection(
      route.section,
      staffUser.role,
      staffPermissions,
    )
      ? route.section
      : 'dashboard';

    const renderAdminSection = (section: AdminSection) => {
      switch (section) {
        case 'dashboard':
          return <AdminOverview onNavigateSection={(s) => navigate({ view: 'admin', section: s })} />;
        case 'products':
          return <AdminProductsView />;
        case 'categories':
          return <AdminCategoriesView />;
        case 'orders':
          return <AdminOrdersView />;
        case 'customers':
          return <AdminCustomersView />;
        case 'inventory':
          return <AdminInventoryView />;
        case 'discounts':
          return <AdminDiscountsView />;
        case 'coupons':
          return <AdminCouponsView />;
        case 'shipping':
          return <AdminShippingView />;
        case 'payments':
          return <AdminPaymentsView />;
        case 'reviews':
          return <AdminReviewsView />;
        case 'banners':
          return <AdminBannersView />;
        case 'analytics':
          return <AdminAnalyticsView />;
        case 'users':
          return <AdminUsersPermissionsView />;
        case 'settings':
          return <AdminSettingsView />;
      }
    };

    return (
      <>
        <AdminLayout
          activeSection={activeSection}
          onSelectSection={(section) => navigate({ view: 'admin', section })}
          onNavigate={navigate}
        >
          {renderAdminSection(activeSection)}
        </AdminLayout>
        <ToastStack />
      </>
    );
  }

  return (
    <StorefrontLayout currentRoute={route} onNavigate={navigate}>
      {route.view === 'home' && (
        <HomePage onNavigate={navigate} onQuickView={(p) => setQuickViewProduct(p)} />
      )}
      {route.view === 'products' && (
        <ProductsPage
          key={`${route.category || 'all'}-${route.search || ''}-${route.dealsOnly ? 'deals' : ''}-${route.badge || ''}`}
          initialCategory={route.category}
          initialSearch={route.search}
          dealsOnly={route.dealsOnly}
          badgeFilter={route.badge}
          onNavigate={navigate}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      )}
      {route.view === 'product' && (
        <ProductDetailPage
          slug={route.slug}
          onNavigate={navigate}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      )}
      {route.view === 'track' && <TrackOrderPage onNavigate={navigate} />}
      {route.view === 'auth' && (
        <AuthSplitPage
          key={route.mode || 'login'}
          initialMode={route.mode}
          onNavigate={navigate}
        />
      )}
      {route.view === 'cart' && <CartPage onNavigate={navigate} />}
      {route.view === 'checkout' && <CheckoutPage onNavigate={navigate} />}
      {route.view === 'account' && (
        <AccountPage
          initialTab={route.tab}
          onNavigate={navigate}
          onQuickView={(p) => setQuickViewProduct(p)}
        />
      )}
      {route.view === 'about' && <AboutPage />}
      {route.view === 'contact' && <ContactPage />}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onOpenPdp={(slug) => navigate({ view: 'product', slug })}
      />
      <ToastStack />
    </StorefrontLayout>
  );
};

export default function App() {
  return (
    <LocaleProvider>
      <CartProvider>
        <StoreProvider>
          <ChillroxRouter />
        </StoreProvider>
      </CartProvider>
    </LocaleProvider>
  );
}
