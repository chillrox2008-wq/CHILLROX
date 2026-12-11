import React from 'react';
import { Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import type { Product } from '../types/chillrox';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (slug: string) => void;
  onQuickView?: (product: Product) => void;
  showQuickView?: boolean;
  discountStyle?: 'off' | 'minus';
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenProduct,
  onQuickView,
  showQuickView = true,
  discountStyle = 'minus',
  layout = 'grid',
}) => {
  const { locale, t, formatPrice } = useLocale();
  const { addToCart, wishlist, toggleWishlist, showToast } = useCart();
  const isWishlisted = wishlist.includes(product.id);
  const title = locale === 'ar' ? product.nameAr : product.nameEn;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) {
      showToast(locale === 'ar' ? 'المنتج غير متوفر حالياً' : 'Product is currently out of stock', 'error');
      return;
    }
    addToCart(product, 1);
    showToast(`${title} — ${t.home.addedToCart}`, 'success');
  };

  const handleWish = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
    showToast(
      isWishlisted
        ? locale === 'ar'
          ? 'تمت الإزالة من المفضلة'
          : 'Removed from wishlist'
        : locale === 'ar'
          ? 'تمت الإضافة إلى المفضلة'
          : 'Added to wishlist',
      'info',
    );
  };

  const badgeText =
    product.discountPercent > 0
      ? discountStyle === 'off'
        ? `${product.discountPercent}% ${t.home.offSuffix}`
        : `-${product.discountPercent}%`
      : null;

  const formattedReviewCount =
    product.reviewCount >= 1000
      ? `${(product.reviewCount / 1000).toFixed(1)}k`
      : String(product.reviewCount);

  if (layout === 'list') {
    return (
      <article
        onClick={() => onOpenProduct(product.slug)}
        className="card-luxury rounded-xl p-4 flex flex-col sm:flex-row gap-5 cursor-pointer group"
      >
        <div className="relative w-full sm:w-52 h-44 bg-[#FAF9F6] rounded-lg border border-[#EFECE6] p-4 shrink-0 overflow-hidden">
          {badgeText && (
            <span className="absolute top-2.5 start-2.5 z-10 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#B88628] text-white tabular-nums">
              {badgeText}
            </span>
          )}
          <button
            type="button"
            onClick={handleWish}
            aria-label={t.pdp.addToWishlist}
            className="absolute top-2.5 end-2.5 z-10 w-8 h-8 rounded-full bg-white border border-[#E8E3DA] flex items-center justify-center text-[#101010] hover:border-[#C69A45] transition-colors"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C69A45] text-[#C69A45]' : ''}`} />
          </button>
          <ProductVisual visual={product.imageUrl} alt={title} className="group-hover:scale-105" />
        </div>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-[#777777] mb-1">{product.brand}</div>
            <h3 className="text-lg font-extrabold text-[#101010] group-hover:text-[#A47924] transition-colors">
              {title}
            </h3>
            <p className="text-sm sm:text-base text-[#777777] mt-1.5 line-clamp-2">
              {locale === 'ar' ? product.descriptionAr : product.descriptionEn}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-0.5 text-[#E5B653]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < Math.round(product.rating) ? 'fill-[#E5B653]' : 'text-[#D6D0C4]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#101010] tabular-nums">{product.rating}</span>
              <span className="text-sm text-[#777777] tabular-nums">({formattedReviewCount})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-3.5 border-t border-[#F0ECE4]">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-extrabold text-[#101010]">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-[#8A857C] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm px-6 py-3 rounded-xl flex items-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{product.stock > 0 ? t.home.addToCart : t.catalog.outOfStock}</span>
              </button>
              {showQuickView && onQuickView && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickView(product);
                  }}
                  aria-label={t.catalog.quickView}
                  className="w-10 h-10 rounded-xl border border-[#E8E3DA] bg-[#F7F6F2] flex items-center justify-center text-[#101010] hover:border-[#C69A45] cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onOpenProduct(product.slug)}
      className="card-luxury rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
    >
      <div>
        <div className="relative aspect-[4/3] w-full bg-[#FFFFFF] rounded-xl overflow-hidden mb-4 flex items-center justify-center p-2">
          {badgeText && (
            <span className="absolute top-2 start-2 z-10 px-2.5 py-1 rounded-md text-xs font-extrabold bg-[#B88628] text-white tabular-nums shadow-xs">
              {badgeText}
            </span>
          )}
          <button
            type="button"
            onClick={handleWish}
            aria-label={t.pdp.addToWishlist}
            className="absolute top-2 end-2 z-10 w-9 h-9 rounded-full bg-white border border-[#E8E3DA] flex items-center justify-center text-[#101010] hover:border-[#C69A45] transition-colors cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C69A45] text-[#C69A45]' : ''}`} />
          </button>
          <ProductVisual visual={product.imageUrl} alt={title} className="group-hover:scale-105" />
        </div>

        <h3 className="text-[15.5px] sm:text-base font-extrabold text-[#101010] leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-[#9E731D] transition-colors">
          {title}
        </h3>

        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex items-center gap-0.5 text-[#E5B653]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`w-4 h-4 ${
                  idx < Math.round(product.rating) ? 'fill-[#E5B653]' : 'text-[#D6D0C4]'
                }`}
              />
            ))}
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#101010] tabular-nums">{product.rating}</span>
          <span className="text-xs sm:text-sm text-[#777777] tabular-nums">({formattedReviewCount})</span>
        </div>

        <div className="flex items-baseline gap-2.5 mt-2.5 tabular-nums">
          <span className="text-lg font-extrabold text-[#101010]">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="text-xs sm:text-sm text-[#8C877E] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4">
        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock <= 0}
          className="flex-1 gold-gradient gold-gradient-hover text-[#101010] font-extrabold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer whitespace-nowrap transition-all"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>{product.stock > 0 ? t.home.addToCart : t.catalog.outOfStock}</span>
        </button>
        {showQuickView && onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label={t.catalog.quickView}
            className="w-11 h-11 rounded-xl border border-[#E8E3DA] bg-[#F7F6F2] flex items-center justify-center text-[#101010] hover:border-[#C69A45] transition-colors shrink-0 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
};
