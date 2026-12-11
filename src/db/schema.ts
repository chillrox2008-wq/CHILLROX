import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ProductSpecItem {
  labelEn: string;
  labelAr: string;
  value: string;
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

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default('Customer'),
  role: text('role').notNull().default('customer'),
  avatarUrl: text('avatar_url').notNull().default(''),
  phone: text('phone').notNull().default(''),
  passwordHash: text('password_hash').notNull().default(''),
  status: text('status').notNull().default('active'),
  addresses: jsonb('addresses').$type<ShippingAddressData[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

export const sellers = pgTable('sellers', {
  id: serial('id').primaryKey(),
  storeName: text('store_name').notNull(),
  storeNameAr: text('store_name_ar').notNull().default(''),
  ownerName: text('owner_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  categoryFocus: text('category_focus').notNull().default('electronics'),
  commissionRate: doublePrecision('commission_rate').notNull().default(12),
  verificationStatus: text('verification_status').notNull().default('pending'),
  walletBalance: doublePrecision('wallet_balance').notNull().default(0),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameAr: text('name_ar').notNull(),
  parentId: integer('parent_id'),
  imageUrl: text('image_url').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  sku: text('sku').notNull().unique(),
  barcode: text('barcode').notNull().default(''),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameAr: text('name_ar').notNull(),
  descriptionEn: text('description_en').notNull().default(''),
  descriptionAr: text('description_ar').notNull().default(''),
  brand: text('brand').notNull(),
  categorySlug: text('category_slug').notNull(),
  price: doublePrecision('price').notNull(),
  originalPrice: doublePrecision('original_price').notNull(),
  discountPercent: integer('discount_percent').notNull().default(0),
  stock: integer('stock').notNull().default(0),
  status: text('status').notNull().default('active'),
  condition: text('condition').notNull().default('new'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isBestSeller: boolean('is_best_seller').notNull().default(false),
  isNewArrival: boolean('is_new_arrival').notNull().default(false),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(0),
  soldCount: integer('sold_count').notNull().default(0),
  imageUrl: text('image_url').notNull(),
  galleryUrls: jsonb('gallery_urls').$type<string[]>().notNull().default([]),
  colors: jsonb('colors').$type<string[]>().notNull().default([]),
  sizes: jsonb('sizes').$type<string[]>().notNull().default([]),
  specs: jsonb('specs').$type<ProductSpecItem[]>().notNull().default([]),
  vendorId: integer('vendor_id').references(() => sellers.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userUid: text('user_uid').notNull().default('guest'),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull().default(''),
  shippingAddress: jsonb('shipping_address').$type<ShippingAddressData>().notNull(),
  deliveryMethod: text('delivery_method').notNull().default('express'),
  paymentMethod: text('payment_method').notNull().default('card'),
  paymentStatus: text('payment_status').notNull().default('paid'),
  fulfillmentStatus: text('fulfillment_status').notNull().default('pending'),
  trackingNumber: text('tracking_number').notNull().default(''),
  couponCode: text('coupon_code').notNull().default(''),
  subtotal: doublePrecision('subtotal').notNull(),
  discountAmount: doublePrecision('discount_amount').notNull().default(0),
  shippingAmount: doublePrecision('shipping_amount').notNull().default(0),
  total: doublePrecision('total').notNull(),
  items: jsonb('items').$type<OrderLineItem[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inventoryMovements = pgTable('inventory_movements', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull(),
  productName: text('product_name').notNull(),
  sku: text('sku').notNull(),
  changeAmount: integer('change_amount').notNull(),
  previousStock: integer('previous_stock').notNull(),
  newStock: integer('new_stock').notNull(),
  reason: text('reason').notNull(),
  createdBy: text('created_by').notNull().default('Admin'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleAr: text('title_ar').notNull(),
  discountType: text('discount_type').notNull().default('percentage'),
  discountValue: doublePrecision('discount_value').notNull(),
  minOrderAmount: doublePrecision('min_order_amount').notNull().default(0),
  usageLimit: integer('usage_limit').notNull().default(500),
  usageCount: integer('usage_count').notNull().default(0),
  expiresAt: text('expires_at').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const discounts = pgTable('discounts', {
  id: serial('id').primaryKey(),
  nameEn: text('name_en').notNull(),
  nameAr: text('name_ar').notNull(),
  categorySlug: text('category_slug').notNull().default('all'),
  discountPercent: integer('discount_percent').notNull(),
  startsAt: text('starts_at').notNull(),
  endsAt: text('ends_at').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const shippingZones = pgTable('shipping_zones', {
  id: serial('id').primaryKey(),
  nameEn: text('name_en').notNull(),
  nameAr: text('name_ar').notNull(),
  countries: text('countries').notNull(),
  carrier: text('carrier').notNull(),
  rate: doublePrecision('rate').notNull(),
  freeOver: doublePrecision('free_over').notNull().default(100),
  estimatedDays: text('estimated_days').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull(),
  productName: text('product_name').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  comment: text('comment').notNull(),
  status: text('status').notNull().default('approved'),
  isReported: boolean('is_reported').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const banners = pgTable('banners', {
  id: serial('id').primaryKey(),
  placement: text('placement').notNull(),
  titleEn: text('title_en').notNull(),
  titleAr: text('title_ar').notNull(),
  subtitleEn: text('subtitle_en').notNull(),
  subtitleAr: text('subtitle_ar').notNull(),
  badgeEn: text('badge_en').notNull().default(''),
  badgeAr: text('badge_ar').notNull().default(''),
  ctaEn: text('cta_en').notNull().default('Shop Now'),
  ctaAr: text('cta_ar').notNull().default('تسوق الآن'),
  ctaLink: text('cta_link').notNull().default('/products'),
  imageUrl: text('image_url').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const rolePermissions = pgTable('role_permissions', {
  id: serial('id').primaryKey(),
  roleKey: text('role_key').notNull().unique(),
  roleNameEn: text('role_name_en').notNull(),
  roleNameAr: text('role_name_ar').notNull(),
  permissions: jsonb('permissions').$type<Record<string, boolean>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const storeSettings = pgTable('store_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
});

export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  userEmail: text('user_email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow(),
});
