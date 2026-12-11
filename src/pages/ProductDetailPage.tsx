import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import type { AppRoute, Product } from '../types/chillrox';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  onNavigate,
  onQuickView,
}) => {
  const { locale, t, formatPrice } = useLocale();
  const { products, reviews, setReviews } = useStore();
  const { addToCart, wishlist, toggleWishlist, markViewed, showToast } = useCart();

  const product = products.find((p) => p.slug === slug) || products[0];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');

  // Review form state
  const [revName, setRevName] = useState('');
  const [revEmail, setRevEmail] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (product) {
      markViewed(product.id);
      setActiveImageIdx(0);
      setSelectedColor(product.colors[0] || '#101010');
      setSelectedSize(product.sizes[0] || 'Standard');
      setQty(1);
    }
  }, [product?.id]);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product?.id && r.status === 'approved'),
    [reviews, product?.id],
  );

  const related = useMemo(
    () =>
      products
        .filter((p) => p.id !== product?.id && p.categorySlug === product?.categorySlug)
        .slice(0, 4),
    [products, product],
  );

  if (!product) {
    return null;
  }

  const gallery = product.galleryUrls.length > 0 ? product.galleryUrls : [product.imageUrl];
  const title = locale === 'ar' ? product.nameAr : product.nameEn;
  const description = locale === 'ar' ? product.descriptionAr : product.descriptionEn;
  const isWishlisted = wishlist.includes(product.id);

  const handleAddToCart = (buyNow = false) => {
    if (product.stock <= 0) {
      showToast(t.catalog.outOfStock, 'error');
      return;
    }
    addToCart(product, qty, selectedColor, selectedSize);
    showToast(`${title} — ${t.home.addedToCart}`, 'success');
    if (buyNow) {
      onNavigate({ view: 'checkout' });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revEmail.trim() || !revTitle.trim() || !revComment.trim()) {
      showToast(locale === 'ar' ? 'يرجى تعبئة جميع الحقول' : 'Please complete all review fields', 'error');
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.nameEn,
          customerName: revName.trim(),
          customerEmail: revEmail.trim(),
          rating: revRating,
          title: revTitle.trim(),
          comment: revComment.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setReviews((prev) => [data.review, ...prev]);
        setRevName('');
        setRevEmail('');
        setRevTitle('');
        setRevComment('');
        showToast(locale === 'ar' ? 'تم نشر تقييمك بنجاح' : 'Review published!', 'success');
      }
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-9 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-[#777777]">
        <button type="button" onClick={() => onNavigate({ view: 'home' })} className="hover:text-[#101010] cursor-pointer">
          {t.nav.home}
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'products', category: product.categorySlug })}
          className="hover:text-[#101010] capitalize cursor-pointer"
        >
          {product.categorySlug}
        </button>
        <span>/</span>
        <span className="text-[#101010] font-semibold truncate">{title}</span>
      </nav>

      {/* Main Split: Gallery + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery Left */}
        <div className="lg:col-span-6 space-y-3">
          <div
            onClick={() => setZoomed((z) => !z)}
            className="relative aspect-[4/3] bg-white rounded-2xl border border-[#E8E3DA] p-8 flex items-center justify-center overflow-hidden cursor-zoom-in shadow-sm"
          >
            {product.discountPercent > 0 && (
              <span className="absolute top-4 start-4 px-3 py-1 rounded-md text-xs font-bold bg-[#B88628] text-white tabular-nums">
                -{product.discountPercent}%
              </span>
            )}
            <span className="absolute bottom-3 end-3 p-2 rounded-lg bg-[#FAF9F6] border border-[#E8E3DA] text-[#777777]">
              <ZoomIn className="w-4 h-4" />
            </span>
            <div className={`w-full h-full transition-transform duration-300 ${zoomed ? 'scale-125' : ''}`}>
              <ProductVisual visual={gallery[activeImageIdx] || product.imageUrl} alt={title} />
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {gallery.map((g, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl bg-white border p-2 cursor-pointer ${
                    activeImageIdx === idx ? 'border-[#C69A45] ring-2 ring-[#C69A45]/30' : 'border-[#E8E3DA]'
                  }`}
                >
                  <ProductVisual visual={g} alt={`${title} ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module Right */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E3DA] p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <div className="text-sm font-bold uppercase tracking-wider text-[#A47924]">
              {product.brand} · SKU {product.sku}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#101010] mt-2 leading-tight">
              {title}
            </h1>

            <div className="flex items-center gap-2.5 mt-3.5">
              <div className="flex items-center gap-0.5 text-[#E5B653]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-[#E5B653]' : 'text-[#D6D0C4]'}`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#101010] tabular-nums">{product.rating}</span>
              <span className="text-sm text-[#777777] tabular-nums">
                ({product.reviewCount.toLocaleString()} {t.pdp.reviewsTab})
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 pt-3 border-t border-[#F0ECE4] tabular-nums">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#101010]">{formatPrice(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-lg text-[#8C877E] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="text-sm font-bold text-[#16A34A]">
                {locale === 'ar' ? `وفر ${product.discountPercent}%` : `Save ${product.discountPercent}%`}
              </span>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CheckCircle2 className={`w-4 h-4 ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`} />
            <span className={product.stock > 0 ? 'text-emerald-700' : 'text-red-600'}>
              {product.stock > 0 ? `${t.pdp.inStockLabel} (${product.stock})` : t.pdp.outOfStockLabel}
            </span>
          </div>

          {/* Color Variants */}
          {product.colors.length > 0 && (
            <div>
              <div className="text-sm font-bold text-[#101010] mb-2">{t.pdp.selectColor}</div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full border cursor-pointer ${
                      selectedColor === c ? 'ring-2 ring-offset-2 ring-[#C69A45]' : 'border-[#D5CFC3]'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size / Capacity Variants */}
          {product.sizes.length > 0 && (
            <div>
              <div className="text-sm font-bold text-[#101010] mb-2">{t.pdp.selectSize}</div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-bold border cursor-pointer transition-colors ${
                      selectedSize === s
                        ? 'bg-[#101010] text-[#F4D48A] border-[#101010]'
                        : 'bg-[#FAF9F6] text-[#101010] border-[#E8E3DA] hover:border-[#C69A45]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-[#E8E3DA] rounded-xl bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 hover:text-[#A47924] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-3 hover:text-[#A47924] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="flex-1 min-w-[160px] gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{t.home.addToCart}</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="bg-[#101010] hover:bg-[#262626] text-[#F4D48A] font-bold text-sm py-3.5 px-6 rounded-xl disabled:opacity-50 cursor-pointer"
            >
              {t.pdp.buyNow}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={t.pdp.addToWishlist}
              className="p-3.5 rounded-xl border border-[#E8E3DA] bg-[#FAF9F6] hover:border-[#C69A45] cursor-pointer"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#C69A45] text-[#C69A45]' : ''}`} />
            </button>
          </div>

          {/* Delivery & Guarantee */}
          <div className="bg-[#FAF9F6] rounded-xl border border-[#E8E3DA] p-5 space-y-3 text-sm text-[#343434]">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#C69A45] shrink-0" />
              <span>{t.pdp.deliveryInfo}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#C69A45] shrink-0" />
              <span>{t.pdp.returnPolicy}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C69A45] shrink-0" />
              <span>{t.benefits.securePaymentSub}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Technical Specs / Reviews */}
      <div className="bg-white rounded-2xl border border-[#E8E3DA] p-7 shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-[#E8E3DA] pb-3.5 mb-6">
          {[
            { id: 'desc', label: t.pdp.descriptionTab },
            { id: 'specs', label: t.pdp.specsTab },
            { id: 'reviews', label: `${t.pdp.reviewsTab} (${productReviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer ${
                activeTab === tab.id ? 'bg-[#101010] text-[#F4D48A]' : 'text-[#777777] hover:text-[#101010]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'desc' && (
          <p className="text-base text-[#343434] leading-relaxed max-w-3xl">{description}</p>
        )}

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-3xl">
            {product.specs.map((sp, i) => (
              <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E8E3DA] text-sm">
                <span className="font-bold text-[#777777]">{locale === 'ar' ? sp.labelAr : sp.labelEn}</span>
                <span className="font-bold text-[#101010]">{sp.value}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3.5">
              {productReviews.length === 0 ? (
                <p className="text-sm text-[#777777]">
                  {locale === 'ar' ? 'لا توجد تقييمات معتمدة بعد.' : 'No reviews yet. Be the first to review!'}
                </p>
              ) : (
                productReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E3DA]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#101010]">{rev.customerName}</span>
                      <div className="flex items-center gap-0.5 text-[#E5B653]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#E5B653]" />
                        ))}
                      </div>
                    </div>
                    <div className="font-bold text-sm mt-1.5">{rev.title}</div>
                    <p className="text-sm text-[#555555] mt-1">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-[#FAF9F6] p-6 rounded-xl border border-[#E8E3DA] space-y-3.5 text-sm">
              <h4 className="font-bold text-base text-[#101010]">{t.pdp.writeReview}</h4>
              <input
                type="text"
                placeholder={locale === 'ar' ? 'الاسم الكامل' : 'Your Name'}
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-white"
              />
              <input
                type="email"
                placeholder={locale === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                value={revEmail}
                onChange={(e) => setRevEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-white"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-white"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} ★
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder={locale === 'ar' ? 'عنوان التقييم' : 'Review Title'}
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-white"
              />
              <textarea
                rows={3}
                placeholder={locale === 'ar' ? 'اكتب تجربتك...' : 'Share your experience...'}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E3DA] bg-white"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="gold-gradient text-[#101010] font-bold text-sm px-6 py-3 rounded-lg cursor-pointer"
              >
                {t.pdp.submitReview}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-extrabold text-[#101010] mb-4">{t.pdp.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpenProduct={(s) => onNavigate({ view: 'product', slug: s })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
