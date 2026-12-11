export type Locale = 'en' | 'ar';
export type CurrencyCode = 'EGP' | 'USD' | 'SAR' | 'AED' | 'EUR';

export type AppRoute =
  | { view: 'home' }
  | { view: 'products'; category?: string; search?: string; dealsOnly?: boolean; badge?: string }
  | { view: 'product'; slug: string }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'track' }
  | { view: 'auth'; mode?: 'login' | 'register' }
  | { view: 'account'; tab?: string }
  | { view: 'seller' }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'admin'; section: AdminSection };

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'discounts'
  | 'coupons'
  | 'shipping'
  | 'payments'
  | 'reviews'
  | 'banners'
  | 'analytics'
  | 'users'
  | 'settings';

export interface ProductSpecItem {
  labelEn: string;
  labelAr: string;
  value: string;
}

export interface Product {
  id: number;
  sku: string;
  barcode: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  brand: string;
  categorySlug: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  stock: number;
  status: 'active' | 'draft' | 'archived' | string;
  condition: 'new' | 'refurbished' | string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  imageUrl: string;
  galleryUrls: string[];
  colors: string[];
  sizes: string[];
  specs: ProductSpecItem[];
  vendorId?: number | null;
  createdAt?: string;
}

export interface Category {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  parentId?: number | null;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface OrderLineItem {
  productId: number;
  nameEn: string;
  nameAr: string;
  imageUrl: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
}

export interface ShippingAddressData {
  fullName: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  postalCode: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddressData;
  deliveryMethod: string;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'refunded' | 'failed' | string;
  fulfillmentStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded' | string;
  trackingNumber: string;
  couponCode: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
  items: OrderLineItem[];
  createdAt: string;
}

export interface CustomerUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string;
  phone: string;
  status: string;
  addresses: ShippingAddressData[];
  createdAt: string;
  orderCount?: number;
  totalSpent?: number;
}

export interface InventoryMovement {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  changeAmount: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface Coupon {
  id: number;
  code: string;
  titleEn: string;
  titleAr: string;
  discountType: 'percentage' | 'fixed' | string;
  discountValue: number;
  minOrderAmount: number;
  usageLimit: number;
  usageCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface DiscountCampaign {
  id: number;
  nameEn: string;
  nameAr: string;
  categorySlug: string;
  discountPercent: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface ShippingZone {
  id: number;
  nameEn: string;
  nameAr: string;
  countries: string;
  carrier: string;
  rate: number;
  freeOver: number;
  estimatedDays: string;
  isActive: boolean;
}

export interface ReviewItem {
  id: number;
  productId: number;
  productName: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  title: string;
  comment: string;
  status: 'approved' | 'pending' | 'rejected' | string;
  isReported: boolean;
  createdAt: string;
}

export interface BannerItem {
  id: number;
  placement: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  badgeEn: string;
  badgeAr: string;
  ctaEn: string;
  ctaAr: string;
  ctaLink: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface RolePermission {
  id: number;
  roleKey: string;
  roleNameEn: string;
  roleNameAr: string;
  permissions: Record<string, boolean>;
}

export interface SellerProfile {
  id: number;
  storeName: string;
  storeNameAr: string;
  ownerName: string;
  email: string;
  phone: string;
  categoryFocus: string;
  commissionRate: number;
  verificationStatus: 'pending' | 'approved' | 'rejected' | string;
  walletBalance: number;
  notes: string;
  createdAt: string;
}

export interface SupportTicket {
  id: number;
  userEmail: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | string;
  createdAt: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  brand: string;
  imageUrl: string;
  price: number;
  originalPrice: number;
  quantity: number;
  color: string;
  size: string;
  stock: number;
}

export type HomepageSectionId =
  | 'categories'
  | 'featured'
  | 'promo_banners'
  | 'custom_sections'
  | 'showcase_tabs'
  | 'recently_viewed';

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  enabled: boolean;
}

export interface StoreSettingsData {
  storeName: string;
  taglineEn: string;
  taglineAr: string;
  supportEmail: string;
  supportPhone: string;
  defaultCurrency: CurrencyCode;
  defaultLanguage: Locale;
  taxRatePercent: number;
  freeShippingThreshold: number;
  enableCod: boolean;
  enableCardDemo: boolean;
  seoTitle: string;
  seoDescription: string;
  notifyOnOrder: boolean;
  notifyLowStock: boolean;
  twoFactorAdmin: boolean;
  homepageSections?: HomepageSectionConfig[];
}

