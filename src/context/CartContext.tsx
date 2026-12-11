import React, { createContext, useContext, useEffect, useState } from 'react';
import type { CartItem, Coupon, Product } from '../types/chillrox';

export interface ToastNotice {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface CartContextValue {
  cart: CartItem[];
  wishlist: number[];
  recentlyViewed: number[];
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  cartCount: number;
  toasts: ToastNotice[];
  addToCart: (product: Product, quantity?: number, color?: string, size?: string) => void;
  updateQty: (productId: number, color: string, size: string, qty: number) => void;
  removeFromCart: (productId: number, color: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  markViewed: (productId: number) => void;
  setAppliedCoupon: (coupon: Coupon | null, discountAmount?: number) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('chillrox_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('chillrox_wishlist');
      return raw ? JSON.parse(raw) : [2, 3];
    } catch {
      return [2, 3];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('chillrox_recent');
      return raw ? JSON.parse(raw) : [1, 2, 3, 4];
    } catch {
      return [1, 2, 3, 4];
    }
  });

  const [appliedCoupon, setCouponState] = useState<Coupon | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    localStorage.setItem('chillrox_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('chillrox_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('chillrox_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addToCart = (product: Product, quantity = 1, color?: string, size?: string) => {
    const chosenColor = color || product.colors[0] || '#101010';
    const chosenSize = size || product.sizes[0] || 'Standard';
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.productId === product.id && i.color === chosenColor && i.size === chosenSize,
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id && i.color === chosenColor && i.size === chosenSize
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          nameEn: product.nameEn,
          nameAr: product.nameAr,
          brand: product.brand,
          imageUrl: product.imageUrl,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity,
          color: chosenColor,
          size: chosenSize,
          stock: product.stock,
        },
      ];
    });
  };

  const updateQty = (productId: number, color: string, size: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, color, size);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.color === color && i.size === size
          ? { ...i, quantity: qty }
          : i,
      ),
    );
  };

  const removeFromCart = (productId: number, color: string, size: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.color === color && i.size === size)),
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponState(null);
    setCouponDiscount(0);
  };

  const toggleWishlist = (productId: number) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const markViewed = (productId: number) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  };

  const setAppliedCoupon = (coupon: Coupon | null, discountAmount = 0) => {
    setCouponState(coupon);
    setCouponDiscount(discountAmount);
  };

  const subtotal = Number(cart.reduce((s, item) => s + item.price * item.quantity, 0).toFixed(2));
  const computedDiscount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? Number(((subtotal * appliedCoupon.discountValue) / 100).toFixed(2))
      : Math.min(subtotal, appliedCoupon.discountValue)
    : couponDiscount;
  const shippingFee = subtotal === 0 || subtotal >= 100 ? 0 : 15;
  const total = Number(Math.max(0, subtotal - computedDiscount + shippingFee).toFixed(2));
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        recentlyViewed,
        appliedCoupon,
        couponDiscount: computedDiscount,
        subtotal,
        shippingFee,
        total,
        cartCount,
        toasts,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        markViewed,
        setAppliedCoupon,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
