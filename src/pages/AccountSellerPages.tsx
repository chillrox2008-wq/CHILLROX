import React, { useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Mail,
  PackageSearch,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, Product } from '../types/chillrox';

export const AccountPage: React.FC<{
  initialTab?: string;
  onNavigate: (route: AppRoute) => void;
  onQuickView: (p: Product) => void;
}> = ({ onNavigate, onQuickView }) => {
  const { locale, t } = useLocale();
  const { products } = useStore();
  const { wishlist } = useCart();

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10 space-y-8 min-h-[60vh]">
      <div className="bg-[#101010] text-white rounded-3xl p-7 sm:p-10 border border-[#C69A45]/40 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl gold-gradient flex items-center justify-center shrink-0">
            <Heart className="w-7 h-7 text-[#101010] fill-[#101010]" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              {locale === 'ar' ? 'قائمة المفضلة والطلبات السريعة' : 'Saved Wishlist & Guest Orders'}
            </h1>
            <p className="text-sm sm:text-base text-[#D5CFC3] mt-1">
              {locale === 'ar'
                ? 'يمكنك الشراء وتتبع طلباتك مباشرة بدون تسجيل حساب.'
                : 'Shop and track any order directly without creating a customer account.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'track' })}
            className="gold-gradient text-[#101010] font-extrabold text-sm px-5 py-3 rounded-xl flex items-center gap-2 cursor-pointer shadow-md"
          >
            <PackageSearch className="w-4 h-4" />
            <span>{t.header.trackOrders}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'products' })}
            className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm px-5 py-3 rounded-xl cursor-pointer"
          >
            {t.cart.continueShopping}
          </button>
        </div>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E3DA] p-14 text-center space-y-4 shadow-xs">
          <ShoppingBag className="w-12 h-12 text-[#C69A45] mx-auto" />
          <h2 className="font-display text-2xl font-bold text-[#101010]">
            {locale === 'ar' ? 'قائمة المفضلة فارغة حالياً' : 'Your wishlist is currently empty'}
          </h2>
          <p className="text-base text-[#777777]">
            {locale === 'ar'
              ? 'اضغط على أيقونة القلب على أي منتج لحفظه هنا للرجوع إليه لاحقاً.'
              : 'Tap the heart icon on any product card to save favorites for later.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'products' })}
            className="gold-gradient text-[#101010] font-extrabold text-sm px-7 py-3.5 rounded-xl cursor-pointer"
          >
            {t.home.viewAllProducts}
          </button>
        </div>
      ) : (
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#101010] mb-5">
            {t.header.wishlist} ({wishlistProducts.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {wishlistProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpenProduct={(slug) => onNavigate({ view: 'product', slug })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SellerOnboardingPage: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  const { locale, t } = useLocale();
  const { setSellers } = useStore();
  const { showToast } = useCart();

  const [storeName, setStoreName] = useState('');
  const [storeNameAr, setStoreNameAr] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [categoryFocus, setCategoryFocus] = useState('electronics');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/sellers/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeName,
        storeNameAr,
        ownerName,
        email,
        phone,
        categoryFocus,
        notes,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSellers((prev) => [data.seller, ...prev]);
      setSubmitted(true);
      showToast(
        locale === 'ar' ? 'تم استلام طلب تسجيل البائع بنجاح' : 'Seller application submitted!',
        'success',
      );
    } else {
      showToast('Please complete all required fields', 'error');
    }
  };

  return (
    <div className="pb-16">
      <section className="bg-[#101010] text-white py-14 px-4 lg:px-8 border-b border-[#C69A45]/30">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C69A45]/50 text-[#F4D48A] text-sm font-bold">
            <Store className="w-4 h-4" />
            <span>CHILLROX Marketplace Partner Program</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold">{t.seller.title}</h1>
          <p className="text-sm sm:text-base text-[#D5CFC3] max-w-2xl mx-auto">{t.seller.subtitle}</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 mt-10">
        {submitted ? (
          <div className="bg-white rounded-3xl border border-[#C69A45]/40 p-10 text-center space-y-5 shadow-sm">
            <CheckCircle2 className="w-14 h-14 text-[#C69A45] mx-auto" />
            <h2 className="font-display text-2xl font-bold">
              {locale === 'ar' ? 'تم تقديم طلبك بنجاح!' : 'Application Received!'}
            </h2>
            <p className="text-base text-[#777777]">
              {locale === 'ar'
                ? 'يمكن للمشرف مراجعة واعتماد المتاجر الجديدة من لوحة التحكم.'
                : 'Our marketplace team and Super Admin can review and approve your store inside the Admin Dashboard.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="gold-gradient text-[#101010] font-bold text-sm px-7 py-3.5 rounded-xl cursor-pointer"
            >
              {t.cart.continueShopping}
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="bg-white rounded-3xl border border-[#E8E3DA] p-8 shadow-sm space-y-5 text-sm">
            <h2 className="font-display text-2xl font-extrabold text-[#101010]">{t.seller.applyTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Store Name (English)"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              />
              <input
                type="text"
                placeholder="اسم المتجر (بالعربية)"
                value={storeNameAr}
                onChange={(e) => setStoreNameAr(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              />
              <input
                type="text"
                required
                placeholder="Owner Full Name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              />
              <input
                type="email"
                required
                placeholder="Business Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              />
              <select
                value={categoryFocus}
                onChange={(e) => setCategoryFocus(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
              >
                <option value="electronics">Electronics</option>
                <option value="fashion">Fashion</option>
                <option value="gaming">Gaming</option>
                <option value="home-living">Home & Living</option>
                <option value="beauty-health">Beauty & Health</option>
              </select>
            </div>
            <textarea
              rows={4}
              placeholder="Tell us about your flagship products and fulfillment capacity..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
            />
            <button
              type="submit"
              className="gold-gradient text-[#101010] font-extrabold text-sm px-7 py-3.5 rounded-xl cursor-pointer"
            >
              {t.seller.submitApp}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { locale } = useLocale();
  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-14 space-y-6">
      <div className="bg-[#101010] text-white rounded-3xl p-10 sm:p-14 border border-[#C69A45]/35 flex flex-col sm:flex-row items-center gap-8">
        <img src={ASSETS.logo} alt="CHILLROX" className="w-32 h-32 rounded-2xl border border-[#C69A45]" />
        <div>
          <h1 className="font-display text-4xl font-extrabold gold-text-gradient">CHILLROX</h1>
          <p className="text-base text-[#D5CFC3] mt-3 leading-relaxed">
            {locale === 'ar'
              ? 'تشيلروكس منصة تسوق عالمية فاخرة تجمع بين أحدث الإلكترونيات وتقنيات الألعاب والأزياء الراقية مع شحن سريع وخدمة عملاء على مدار الساعة.'
              : 'CHILLROX is a luxury international e-commerce destination uniting flagship electronics, next-generation gaming hardware, fashion, and lifestyle essentials under one curated roof.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { locale } = useLocale();
  const { showToast } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await fetch('/api/support-tickets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userEmail: email || 'concierge@chillrox.com',
              subject: `Contact from ${name}`,
              message: msg,
            }),
          });
          setName('');
          setEmail('');
          setMsg('');
          showToast(locale === 'ar' ? 'تم إرسال رسالتك بنجاح' : 'Message received by CHILLROX Concierge', 'success');
        }}
        className="bg-white rounded-3xl border border-[#E8E3DA] p-9 shadow-sm space-y-5 text-sm"
      >
        <div className="flex items-center gap-3">
          <Mail className="w-6 h-6 text-[#C69A45]" />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
            {locale === 'ar' ? 'تواصل مع خدمة العملاء' : 'Contact CHILLROX Concierge'}
          </h1>
        </div>
        <input
          type="text"
          required
          placeholder={locale === 'ar' ? 'الاسم الكامل' : 'Full Name'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
        />
        <input
          type="email"
          required
          placeholder={locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
        />
        <textarea
          rows={4}
          required
          placeholder={locale === 'ar' ? 'كيف يمكننا مساعدتك؟' : 'How can we assist you?'}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6]"
        />
        <button type="submit" className="gold-gradient text-[#101010] font-extrabold text-sm px-7 py-3.5 rounded-xl cursor-pointer">
          {locale === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};
