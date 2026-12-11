import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { ASSETS } from '../data/assets';
import { useLocale } from '../context/LocaleContext';
import type { AppRoute, OrderLineItem } from '../types/chillrox';

interface TrackedOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  fulfillmentStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryMethod: string;
  trackingNumber: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
  items: OrderLineItem[];
  shippingCity: string;
  shippingCountry: string;
  createdAt: string;
}

const STEPS = ['pending', 'processing', 'shipped', 'delivered'] as const;

export const TrackOrderPage: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({
  onNavigate,
}) => {
  const { locale, formatPrice } = useLocale();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<TrackedOrder[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runLookup = async (lookupValue: string) => {
    const clean = lookupValue.trim();
    if (!clean) return;
    setQuery(clean);
    setSearching(true);
    setErrorMsg(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Search failed');
        setResults([]);
        return;
      }
      setResults(data.orders || []);
    } catch {
      setErrorMsg(locale === 'ar' ? 'حدث خطأ أثناء البحث عن الطلب' : 'Unable to fetch order status.');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(query);
  };

  const stepIndex = (status: string) => {
    if (status === 'cancelled' || status === 'refunded') return -1;
    const idx = STEPS.indexOf(status as (typeof STEPS)[number]);
    return idx === -1 ? 0 : idx;
  };

  const stepMeta = [
    {
      key: 'pending',
      icon: Clock,
      en: 'Order Received',
      ar: 'تم استلام الطلب',
    },
    {
      key: 'processing',
      icon: Package,
      en: 'Preparing & Packing',
      ar: 'جاري التجهيز والتغليف',
    },
    {
      key: 'shipped',
      icon: Truck,
      en: 'Out for Delivery',
      ar: 'تم الشحن في الطريق إليك',
    },
    {
      key: 'delivered',
      icon: PackageCheck,
      en: 'Delivered',
      ar: 'تم التوصيل بنجاح',
    },
  ];

  return (
    <div className="pb-16">
      {/* Dark Luxury Header Banner */}
      <section className="relative bg-[#0B0B0B] text-white overflow-hidden border-b border-[#C69A45]/30">
        <img
          src={ASSETS.adminLionBanner}
          alt="Track CHILLROX Order"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/85 to-[#080808]/80" />

        <div className="relative z-10 max-w-[1100px] mx-auto px-4 lg:px-8 py-14 sm:py-16 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C69A45]/50 bg-[#101010]/80 text-[#F4D48A] text-sm font-bold">
            <Truck className="w-4 h-4" />
            <span>
              {locale === 'ar'
                ? 'تتبع مباشر بدون الحاجة لتسجيل الدخول'
                : 'INSTANT GUEST ORDER TRACKING · NO LOGIN REQUIRED'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            {locale === 'ar' ? (
              <>
                تتبع <span className="gold-text-gradient">حالة طلبك</span> لحظة بلحظة
              </>
            ) : (
              <>
                Track Your <span className="gold-text-gradient">CHILLROX</span> Order
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-[#DED8CC] max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'أدخل رقم الطلب (مثل #CHL-10425) أو رقم التليفون المستخدم عند الشراء لمعرفة حالة الشحنة فوراً.'
              : 'Enter your Order ID (e.g. #CHL-10425) or the phone number used at checkout to see live fulfillment progress.'}
          </p>

          <form
            onSubmit={handleSubmit}
            className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl shadow-2xl border border-[#C69A45]/40"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#C69A45] absolute start-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  locale === 'ar'
                    ? 'رقم الطلب (#CHL-10425) أو رقم التليفون...'
                    : 'Enter Order ID (#CHL-10425) or Phone Number...'
                }
                className="w-full ps-12 pe-4 py-3.5 rounded-xl text-base text-[#101010] placeholder:text-[#777777] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base px-8 py-3.5 rounded-xl shadow-md cursor-pointer whitespace-nowrap"
            >
              {searching
                ? locale === 'ar'
                  ? 'جاري البحث...'
                  : 'Searching...'
                : locale === 'ar'
                  ? 'تتبع الطلب'
                  : 'Track Now'}
            </button>
          </form>

          {/* Quick Sample Lookup Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-sm text-[#D5CFC3] pt-1">
            <span>{locale === 'ar' ? 'جرّب طلب جاهز:' : 'Quick Lookup:'}</span>
            {['#CHL-10425', '#CHL-10424', '#CHL-10423', '+20 10 9231 4401'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => runLookup(sample)}
                className="px-3.5 py-1 rounded-full bg-white/10 hover:bg-[#C69A45] hover:text-[#101010] text-xs font-bold transition-colors cursor-pointer tabular-nums"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Area */}
      <div className="max-w-[1100px] mx-auto px-4 lg:px-8 mt-10 space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-5 text-base font-semibold text-center">
            {errorMsg}
          </div>
        )}

        {searched && !searching && results.length === 0 && !errorMsg && (
          <div className="bg-white rounded-3xl border border-[#E8E3DA] p-12 text-center shadow-sm space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#C69A45] mx-auto" />
            <h2 className="font-display text-2xl font-extrabold text-[#101010]">
              {locale === 'ar' ? 'لم يتم العثور على طلبات مطابقة' : 'No Matching Orders Found'}
            </h2>
            <p className="text-base text-[#777777] max-w-md mx-auto">
              {locale === 'ar'
                ? 'تأكد من كتابة رقم الطلب أو رقم التليفون بشكل صحيح، أو جرّب البحث برقم التتبع.'
                : 'Double-check your Order ID or phone number and try again.'}
            </p>
          </div>
        )}

        {results.map((order) => {
          const activeIdx = stepIndex(order.fulfillmentStatus);
          return (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-[#E8E3DA] shadow-md overflow-hidden"
            >
              {/* Top Order Header */}
              <div className="bg-[#101010] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#C69A45]/30">
                <div>
                  <div className="text-xs text-[#E5B653] font-bold uppercase tracking-wider">
                    {locale === 'ar' ? 'رقم الطلب' : 'ORDER REFERENCE'}
                  </div>
                  <div className="font-display text-2xl font-extrabold tabular-nums mt-0.5">
                    {order.orderNumber}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div>
                    <span className="text-[#B8B8B8]">{locale === 'ar' ? 'رقم الشحنة: ' : 'Tracking: '}</span>
                    <strong className="text-[#F4D48A] font-mono">
                      {order.trackingNumber || 'Preparing'}
                    </strong>
                  </div>
                  <span className="px-4 py-1.5 rounded-full gold-gradient text-[#101010] font-extrabold capitalize">
                    {order.fulfillmentStatus}
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                {/* 4-Step Progress Timeline */}
                {activeIdx >= 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {stepMeta.map((step, idx) => {
                      const Icon = step.icon;
                      const reached = idx <= activeIdx;
                      return (
                        <div
                          key={step.key}
                          className={`p-4 rounded-2xl border flex sm:flex-col items-center sm:items-start gap-3 transition-all ${
                            reached
                              ? 'border-[#C69A45] bg-[#FAF7EE]'
                              : 'border-[#E8E3DA] bg-[#FAF9F6] opacity-60'
                          }`}
                        >
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                              reached
                                ? 'gold-gradient text-[#101010] shadow-xs'
                                : 'bg-white border border-[#E8E3DA] text-[#777777]'
                            }`}
                          >
                            {reached && idx < activeIdx ? (
                              <CheckCircle2 className="w-6 h-6" />
                            ) : (
                              <Icon className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-extrabold text-[#101010]">
                              {locale === 'ar' ? step.ar : step.en}
                            </div>
                            <div className="text-xs text-[#777777] mt-0.5 capitalize">{step.key}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 font-bold text-base capitalize">
                    {locale === 'ar'
                      ? `حالة الطلب: ${order.fulfillmentStatus}`
                      : `Order status: ${order.fulfillmentStatus}`}
                  </div>
                )}

                {/* Order Items & Destination */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[#F0ECE4]">
                  <div className="lg:col-span-8 space-y-3">
                    <h3 className="font-display text-lg font-extrabold text-[#101010]">
                      {locale === 'ar' ? 'المنتجات المشمولة في الطلب' : 'Items in Your Order'}
                    </h3>
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E8E3DA]"
                      >
                        <div className="w-16 h-16 rounded-xl bg-white border border-[#EFECE6] p-1.5 shrink-0">
                          <ProductVisual visual={item.imageUrl} alt={item.nameEn} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-base text-[#101010] truncate">
                            {locale === 'ar' ? item.nameAr : item.nameEn}
                          </div>
                          <div className="text-sm text-[#777777] tabular-nums">
                            {locale === 'ar' ? 'الكمية:' : 'Qty:'} {item.quantity} ×{' '}
                            {formatPrice(item.price)}
                          </div>
                        </div>
                        <div className="text-base font-extrabold text-[#101010] tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="lg:col-span-4 bg-[#FAF9F6] rounded-2xl border border-[#E8E3DA] p-5 space-y-4">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-5 h-5 text-[#C69A45] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-extrabold text-[#101010]">
                          {locale === 'ar' ? 'وجهة التوصيل' : 'Delivery Destination'}
                        </div>
                        <div className="text-sm text-[#555555] mt-1">
                          {order.customerName}
                        </div>
                        <div className="text-sm text-[#777777]">
                          {order.shippingCity}, {order.shippingCountry}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#E8E3DA] pt-3 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#777777]">{locale === 'ar' ? 'الدفع' : 'Payment'}</span>
                        <strong className="capitalize">{order.paymentStatus}</strong>
                      </div>
                      <div className="flex justify-between text-lg font-extrabold text-[#101010] pt-2 border-t border-[#E8E3DA]">
                        <span>{locale === 'ar' ? 'الإجمالي' : 'Order Total'}</span>
                        <span className="tabular-nums text-[#A47924]">{formatPrice(order.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {!searched && (
          <div className="bg-white rounded-3xl border border-[#E8E3DA] p-8 sm:p-10 text-center space-y-4 shadow-xs">
            <h2 className="font-display text-2xl font-extrabold text-[#101010]">
              {locale === 'ar'
                ? 'هل تريد التسوق أولاً؟ اطلب فوراً بدون إنشاء حساب'
                : 'Ready to Shop? Order Directly Without an Account'}
            </h2>
            <p className="text-base text-[#777777] max-w-xl mx-auto">
              {locale === 'ar'
                ? 'في متجر تشيلروكس يمكنك إتمام طلبك في ثوانٍ باسمك ورقم تليفونك فقط ثم متابعته من هذه الصفحة.'
                : 'Shop CHILLROX freely as a guest with just your name, phone number, and address — and track delivery right here anytime.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'products' })}
              className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base px-8 py-3.5 rounded-full shadow-md cursor-pointer"
            >
              {locale === 'ar' ? 'تصفح جميع المنتجات' : 'Browse All Products'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
