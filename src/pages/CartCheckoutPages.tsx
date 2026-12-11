import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Heart,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, Order } from '../types/chillrox';

export const CartPage: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  const { locale, t, formatPrice } = useLocale();
  const {
    cart,
    subtotal,
    couponDiscount,
    shippingFee,
    total,
    appliedCoupon,
    updateQty,
    removeFromCart,
    toggleWishlist,
    setAppliedCoupon,
    showToast,
  } = useCart();

  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [validating, setValidating] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidating(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Invalid coupon', 'error');
        return;
      }
      setAppliedCoupon(data.coupon, data.discountAmount);
      showToast(`${data.coupon.code} applied!`, 'success');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10 min-h-[60vh]">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#101010] mb-7">
        {t.cart.title}
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-14 text-center shadow-sm">
          <div className="w-20 h-20 rounded-2xl bg-[#FAF9F6] border border-[#E8E3DA] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-10 h-10 text-[#C69A45]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#101010]">{t.cart.emptyTitle}</h2>
          <p className="text-base text-[#777777] mt-2">{t.cart.emptyDesc}</p>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'products' })}
            className="mt-6 gold-gradient text-[#101010] font-extrabold text-sm px-8 py-3.5 rounded-xl cursor-pointer shadow-md"
          >
            {t.cart.continueShopping}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const title = locale === 'ar' ? item.nameAr : item.nameEn;
              return (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="bg-white rounded-2xl border border-[#E8E3DA] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-xs"
                >
                  <div
                    onClick={() => onNavigate({ view: 'product', slug: item.slug })}
                    className="w-28 h-24 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] p-2.5 shrink-0 cursor-pointer"
                  >
                    <ProductVisual visual={item.imageUrl} alt={title} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#A47924] uppercase tracking-wider">{item.brand}</div>
                    <h3
                      onClick={() => onNavigate({ view: 'product', slug: item.slug })}
                      className="font-bold text-base sm:text-lg text-[#101010] hover:text-[#A47924] cursor-pointer truncate mt-0.5"
                    >
                      {title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5 text-sm text-[#777777]">
                      <span>{item.size}</span>
                      <span
                        className="inline-block w-4 h-4 rounded-full border border-[#D5CFC3]"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                    <div className="flex items-center gap-5 mt-3 text-sm">
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(item.productId);
                          removeFromCart(item.productId, item.color, item.size);
                        }}
                        className="text-[#777777] hover:text-[#101010] flex items-center gap-1.5 cursor-pointer font-medium"
                      >
                        <Heart className="w-4 h-4" />
                        <span>{t.cart.saveWishlist}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.color, item.size)}
                        className="text-red-600 hover:text-red-700 flex items-center gap-1.5 cursor-pointer font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{t.cart.remove}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 self-end sm:self-center">
                    <div className="flex items-center border border-[#E8E3DA] rounded-xl bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.color, item.size, item.quantity - 1)}
                        className="p-2.5 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3.5 text-sm font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.color, item.size, item.quantity + 1)}
                        className="p-2.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-end min-w-[110px] tabular-nums">
                      <div className="font-extrabold text-base text-[#101010]">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                      <div className="text-xs text-[#777777]">{formatPrice(item.price)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E3DA] p-6 sm:p-7 shadow-sm space-y-5">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-[#C69A45] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={t.cart.couponPlaceholder}
                  className="w-full ps-10 pe-3 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#C69A45]"
                />
              </div>
              <button
                type="submit"
                disabled={validating}
                className="bg-[#101010] text-[#F4D48A] font-bold text-sm px-5 py-3 rounded-xl cursor-pointer"
              >
                {t.cart.applyCoupon}
              </button>
            </form>

            <div className="space-y-3 text-sm border-t border-[#F0ECE4] pt-4">
              <div className="flex justify-between">
                <span className="text-[#777777]">{t.cart.subtotal}</span>
                <span className="font-bold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    {t.cart.discount} ({appliedCoupon?.code})
                  </span>
                  <span className="font-bold tabular-nums">-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#777777]">{t.cart.shipping}</span>
                <span className="font-bold tabular-nums">
                  {shippingFee === 0 ? t.cart.free : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#101010] border-t border-[#E8E3DA] pt-3.5">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'checkout' })}
              className="w-full gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base py-4 rounded-xl shadow-md cursor-pointer"
            >
              {t.cart.proceedCheckout}
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'products' })}
              className="w-full border border-[#E8E3DA] bg-[#FAF9F6] hover:border-[#C69A45] text-[#101010] font-bold text-sm py-3.5 rounded-xl cursor-pointer"
            >
              {t.cart.continueShopping}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  const { locale, t, formatPrice } = useLocale();
  const { cart, subtotal, couponDiscount, shippingFee, total, appliedCoupon, clearCart, showToast } =
    useCart();
  const { setOrders, refreshStore } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+20 10 ');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState(locale === 'ar' ? 'مصر' : 'Egypt');
  const [city, setCity] = useState(locale === 'ar' ? 'القاهرة' : 'Cairo');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('11511');
  const [deliveryMethod, setDeliveryMethod] = useState<'express' | 'standard'>('express');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'fawaterk' | 'card' | 'apple_pay'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || phone.trim().length < 6 || street.trim().length < 3) {
      showToast(
        locale === 'ar'
          ? 'يرجى كتابة الاسم ورقم التليفون وعنوان التوصيل بالتفصيل'
          : 'Please enter your full name, phone number, and delivery address',
        'error',
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: fullName.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            country: country.trim(),
            city: city.trim(),
            street: street.trim(),
            postalCode: postalCode.trim() || '00000',
          },
          deliveryMethod,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
          items: cart.map((c) => ({
            productId: c.productId,
            nameEn: c.nameEn,
            nameAr: c.nameAr,
            imageUrl: c.imageUrl,
            price: c.price,
            quantity: c.quantity,
            color: c.color,
            size: c.size,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Checkout error', 'error');
        return;
      }
      setOrders((prev) => [data.order, ...prev]);
      clearCart();
      await refreshStore();

      if (paymentMethod === 'fawaterk') {
        const fwRes = await fetch('/api/payments/fawaterk/create-invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: data.order.id }),
        });
        const fwData = await fwRes.json();
        if (fwRes.ok && fwData.url) {
          window.location.href = fwData.url;
          return;
        }
        showToast(
          fwData.error ||
            (locale === 'ar'
              ? 'تم تسجيل الطلب، يرجى إضافة FAWATERK_API_KEY في ملف .env لتفعيل رابط الدفع'
              : 'Order saved, please configure FAWATERK_API_KEY in .env to open payment link'),
          'info',
        );
      }

      setConfirmedOrder(data.order);
      showToast(t.checkout.confirmedTitle, 'success');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#C69A45]/45 p-9 text-center shadow-lg space-y-5">
          <div className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-11 h-11 text-[#101010]" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#101010]">
            {t.checkout.confirmedTitle}
          </h1>
          <p className="text-base text-[#777777]">{t.checkout.confirmedSub}</p>
          <div className="bg-[#FAF9F6] rounded-2xl border border-[#E8E3DA] p-5 text-sm space-y-3 text-start">
            <div className="flex justify-between">
              <span className="text-[#777777]">{locale === 'ar' ? 'رقم الطلب' : 'Order ID'}</span>
              <strong className="tabular-nums text-[#101010]">{confirmedOrder.orderNumber}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">{locale === 'ar' ? 'رقم التتبع' : 'Tracking Code'}</span>
              <strong className="tabular-nums text-[#101010]">{confirmedOrder.trackingNumber}</strong>
            </div>
            <div className="flex justify-between border-t border-[#E8E3DA] pt-2.5">
              <span className="text-[#777777]">{t.cart.total}</span>
              <strong className="tabular-nums text-base text-[#A47924]">{formatPrice(confirmedOrder.total)}</strong>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'track' })}
              className="gold-gradient text-[#101010] font-extrabold text-sm px-7 py-3.5 rounded-xl cursor-pointer shadow-md"
            >
              {t.checkout.trackOrderBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="bg-[#101010] text-white font-bold text-sm px-7 py-3.5 rounded-xl cursor-pointer"
            >
              {t.cart.continueShopping}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#101010] mb-5">
        {t.checkout.title}
      </h1>

      <div className="mb-7 bg-[#FAF7EE] border border-[#C69A45]/45 rounded-2xl px-5 py-4 flex items-center gap-3.5 text-sm font-medium text-[#5B4516]">
        <Info className="w-5 h-5 text-[#C69A45] shrink-0" />
        <span>{t.checkout.demoNotice}</span>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Customer Info & Shipping Address */}
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-6 sm:p-7 shadow-xs space-y-5">
            <h2 className="font-display font-bold text-lg text-[#101010]">
              {t.checkout.customerInfo} & {t.checkout.shippingAddress}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <input
                type="text"
                required
                placeholder={locale === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
              <input
                type="tel"
                required
                dir="ltr"
                placeholder={locale === 'ar' ? 'رقم التليفون * (+20 10 ...)' : 'Phone Number * (+20 10 ...)'}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45] tabular-nums"
              />
              <input
                type="email"
                placeholder={locale === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email Address (Optional)'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
              <input
                type="text"
                required
                placeholder={locale === 'ar' ? 'الدولة / المحافظة *' : 'Country *'}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
              <input
                type="text"
                required
                placeholder={locale === 'ar' ? 'المدينة / المنطقة *' : 'City / District *'}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
              <input
                type="text"
                placeholder={locale === 'ar' ? 'الرمز البريدي' : 'Postal Code'}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
              <input
                type="text"
                required
                placeholder={locale === 'ar' ? 'العنوان التفصيلي والشارع ورقم الشقة *' : 'Street Address, Building & Apartment *'}
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] focus:outline-none focus:border-[#C69A45]"
              />
            </div>
          </div>

          {/* Delivery & Payment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E8E3DA] p-6 shadow-xs space-y-3.5">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C69A45]" />
                <span>{t.checkout.deliveryMethod}</span>
              </h3>
              {[
                { id: 'express', label: locale === 'ar' ? 'شحن سريع (1–3 أيام)' : 'Express Air (1–3 Days)' },
                { id: 'standard', label: locale === 'ar' ? 'شحن قياسي (3–6 أيام)' : 'Standard Courier (3–6 Days)' },
              ].map((d) => (
                <label
                  key={d.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm cursor-pointer ${
                    deliveryMethod === d.id ? 'border-[#C69A45] bg-[#FAF7EE]' : 'border-[#E8E3DA]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={deliveryMethod === d.id}
                    onChange={() => setDeliveryMethod(d.id as 'express' | 'standard')}
                    className="accent-[#C69A45] w-4 h-4"
                  />
                  <span className="font-semibold">{d.label}</span>
                </label>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#E8E3DA] p-6 shadow-xs space-y-3.5">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C69A45]" />
                <span>{t.checkout.paymentMethod}</span>
              </h3>
              {[
                { id: 'cod', label: locale === 'ar' ? 'الدفع عند الاستلام (كاش)' : 'Cash on Delivery (COD)' },
                {
                  id: 'fawaterk',
                  label:
                    locale === 'ar'
                      ? 'الدفع الإلكتروني عبر فواتيرك (فيزا / ميزة / فوري / محافظ)'
                      : 'Fawaterk Online Payment (Cards / Fawry / Wallets)',
                },
                { id: 'card', label: locale === 'ar' ? 'بطاقة ائتمانية / ميزة (أونلاين)' : 'Credit / Debit Card' },
                { id: 'apple_pay', label: 'Apple Pay / InstaPay' },
              ].map((pm) => (
                <label
                  key={pm.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm cursor-pointer ${
                    paymentMethod === pm.id ? 'border-[#C69A45] bg-[#FAF7EE]' : 'border-[#E8E3DA]'
                  }`}
                >
                  <input
                    type="radio"
                    checked={paymentMethod === pm.id}
                    onChange={() => setPaymentMethod(pm.id as 'cod' | 'fawaterk' | 'card' | 'apple_pay')}
                    className="accent-[#C69A45] w-4 h-4"
                  />
                  <span className="font-semibold">{pm.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E3DA] p-6 sm:p-7 shadow-sm space-y-5">
          <h3 className="font-display font-bold text-lg">{t.checkout.orderSummary}</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}`}
                className="flex items-center justify-between text-sm gap-2"
              >
                <span className="truncate font-medium">
                  {locale === 'ar' ? item.nameAr : item.nameEn} × {item.quantity}
                </span>
                <span className="font-bold tabular-nums shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E8E3DA] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#777777]">{t.cart.subtotal}</span>
              <span className="font-bold tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t.cart.discount}</span>
                <span className="font-bold tabular-nums">-{formatPrice(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#777777]">{t.cart.shipping}</span>
              <span className="font-bold tabular-nums">
                {shippingFee === 0 ? t.cart.free : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-extrabold border-t border-[#E8E3DA] pt-3.5">
              <span>{t.cart.total}</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-base py-4 rounded-xl shadow-md disabled:opacity-50 cursor-pointer"
          >
            {submitting ? '...' : t.checkout.placeOrder}
          </button>
        </div>
      </form>
    </div>
  );
};
