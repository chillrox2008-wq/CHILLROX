import 'dotenv/config';
import express, { type NextFunction, type Response } from 'express';
import crypto from 'node:crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  banners,
  categories,
  coupons,
  discounts,
  inventoryMovements,
  orders,
  products,
  reviews,
  rolePermissions,
  sellers,
  shippingZones,
  storeSettings,
  supportTickets,
  users,
} from './src/db/schema.ts';
import { optionalAuth, type AuthRequest } from './src/middleware/auth.ts';

const SESSION_SECRET = process.env['SESSION_SECRET'] || crypto.randomBytes(32).toString('hex');

const VALID_STAFF_ROLES = [
  'super_admin',
  'admin',
  'store_manager',
  'product_manager',
  'order_manager',
  'support_agent',
] as const;

function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, '').trim();
}

function phoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

interface StaffTokenPayload {
  uid: string;
  userId: number;
  role: string;
  exp: number;
}

function signStaffToken(payload: Omit<StaffTokenPayload, 'exp'>): string {
  const fullPayload: StaffTokenPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyStaffToken(token: string): StaffTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  try {
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as StaffTokenPayload;
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function sanitizeUser<T extends { passwordHash?: string }>(u: T): Omit<T, 'passwordHash'> {
  const { passwordHash: _removed, ...safe } = u;
  return safe;
}

interface StaffAuthRequest extends AuthRequest {
  staffUser?: {
    id: number;
    uid: string;
    name: string;
    phone: string;
    email: string;
    role: string;
    status: string;
  };
}

async function getRolePermMap(roleKey: string): Promise<Record<string, boolean>> {
  if (roleKey === 'super_admin') {
    return {
      products: true,
      orders: true,
      customers: true,
      inventory: true,
      promotions: true,
      analytics: true,
      users: true,
      settings: true,
      vendors: true,
    };
  }
  const [roleRow] = await db.select().from(rolePermissions).where(eq(rolePermissions.roleKey, roleKey));
  return (roleRow?.permissions as Record<string, boolean>) || {};
}

const requireStaffAuth = async (req: StaffAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  await ensureSeeded();
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Staff sign-in required to perform admin actions.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const decoded = verifyStaffToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const [dbUser] = await db.select().from(users).where(eq(users.id, decoded.userId));
  if (!dbUser || dbUser.status !== 'active' || dbUser.role === 'customer') {
    res.status(403).json({ error: 'Access denied: Active staff account required.' });
    return;
  }
  req.staffUser = sanitizeUser(dbUser);
  next();
};

const requirePermission = (permKey: string) => {
  return async (req: StaffAuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.staffUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.staffUser.role === 'super_admin') {
      next();
      return;
    }
    const perms = await getRolePermMap(req.staffUser.role);
    if (!perms[permKey]) {
      res.status(403).json({ error: `Permission denied: "${permKey}" access is disabled for your role.` });
      return;
    }
    next();
  };
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 6_000_000;
  }
  return false;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'CHILLROX' });
});

// Storefront + Admin Bootstrap (lazy seeding on first request)
app.get('/api/bootstrap', optionalAuth, async (_req, res) => {
  try {
    await ensureSeeded();
    const [
      allProducts,
      allCategories,
      allBanners,
      allReviews,
      allCoupons,
      allDiscounts,
      allShipping,
      allOrders,
      allCustomers,
      allMovements,
      allRoles,
      allSellers,
      allSettings,
      allTickets,
    ] = await Promise.all([
      db.select().from(products).orderBy(products.id),
      db.select().from(categories).orderBy(categories.sortOrder, categories.id),
      db.select().from(banners).orderBy(banners.sortOrder, banners.id),
      db.select().from(reviews).orderBy(desc(reviews.createdAt)),
      db.select().from(coupons).orderBy(desc(coupons.id)),
      db.select().from(discounts).orderBy(desc(discounts.id)),
      db.select().from(shippingZones).orderBy(shippingZones.id),
      db.select().from(orders).orderBy(desc(orders.id)),
      db.select().from(users).orderBy(desc(users.id)),
      db.select().from(inventoryMovements).orderBy(desc(inventoryMovements.id)),
      db.select().from(rolePermissions).orderBy(rolePermissions.id),
      db.select().from(sellers).orderBy(desc(sellers.id)),
      db.select().from(storeSettings),
      db.select().from(supportTickets).orderBy(desc(supportTickets.id)),
    ]);

    const generalSetting = allSettings.find((s) => s.key === 'general')?.value ?? {};

    res.json({
      products: allProducts,
      categories: allCategories,
      banners: allBanners,
      reviews: allReviews,
      coupons: allCoupons,
      discounts: allDiscounts,
      shippingZones: allShipping,
      orders: allOrders,
      customers: allCustomers.map(sanitizeUser),
      inventoryMovements: allMovements,
      rolePermissions: allRoles,
      sellers: allSellers,
      settings: generalSetting,
      supportTickets: allTickets,
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    const details = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: 'Unable to load store data. Please try again.', details });
  }
});

// Staff Auth: Register with Phone Number + Password
app.post('/api/auth/register', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(6).max(100),
      role: z.enum(VALID_STAFF_ROLES).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid name, phone number, and password (min 6 chars).' });
      return;
    }

    const { name, phone, password, role: requestedRole } = parsed.data;
    const norm = normalizePhone(phone);
    const digits = phoneDigits(phone);
    if (digits.length < 7) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }

    const allUsers = await db.select().from(users);
    const existing = allUsers.find(
      (u) => normalizePhone(u.phone) === norm || (digits.length >= 9 && phoneDigits(u.phone).endsWith(digits.slice(-9))),
    );
    if (existing && existing.passwordHash) {
      res.status(409).json({ error: 'This phone number is already registered. Please sign in.' });
      return;
    }

    const assignedRole = 'customer';

    const passwordHash = hashPassword(password);

    let savedUser;
    if (existing) {
      const [updated] = await db
        .update(users)
        .set({ name, phone: phone.trim(), passwordHash, role: assignedRole, status: 'active' })
        .where(eq(users.id, existing.id))
        .returning();
      savedUser = updated;
    } else {
      const [created] = await db
        .insert(users)
        .values({
          uid: `customer-${crypto.randomUUID()}`,
          email: '',
          name,
          phone: phone.trim(),
          passwordHash,
          role: assignedRole,
          status: 'active',
          avatarUrl: '',
          addresses: [],
        })
        .returning();
      savedUser = created;
    }

    const permissions = await getRolePermMap(savedUser.role);
    const token = signStaffToken({ uid: savedUser.uid, userId: savedUser.id, role: savedUser.role });
    res.status(201).json({ user: sanitizeUser(savedUser), permissions, token });
  } catch (error) {
    console.error('Staff register error:', error);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// Staff Auth: Login with Phone Number + Password
app.post('/api/auth/login', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(1).max(100),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Phone number and password are required.' });
      return;
    }

    const { phone, password } = parsed.data;
    const identifier = phone.trim().toLowerCase();
    const norm = normalizePhone(phone);
    const digits = phoneDigits(phone);

    const allUsers = await db.select().from(users);
    const matched = allUsers.find(
      (u) =>
        Boolean(u.passwordHash) &&
        (u.email.toLowerCase() === identifier ||
          normalizePhone(u.phone) === norm ||
          (digits.length >= 9 && phoneDigits(u.phone).endsWith(digits.slice(-9)))),
    );

    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({ error: 'Invalid phone number or password.' });
      return;
    }

    if (matched.status !== 'active') {
      res.status(403).json({ error: 'Account is suspended.' });
      return;
    }

    const permissions = await getRolePermMap(matched.role);
    const token = signStaffToken({ uid: matched.uid, userId: matched.id, role: matched.role });
    res.json({ user: sanitizeUser(matched), permissions, token });
  } catch (error) {
    console.error('Staff login error:', error);
    res.status(500).json({ error: 'Sign-in failed. Please try again.' });
  }
});

// Staff Auth: Current Session Check
app.get('/api/auth/me', requireStaffAuth, async (req: StaffAuthRequest, res) => {
  const permissions = await getRolePermMap(req.staffUser!.role);
  res.json({ user: req.staffUser, permissions });
});

// Auth user sync via Firebase ID token (kept for compatibility)
app.post('/api/auth/sync', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const uid = req.user.uid;
    const email = req.user.email ?? '';
    const name = req.user.name || email.split('@')[0] || 'CHILLROX Member';
    const avatarUrl = req.user.picture || '';
    const role = email.toLowerCase() === 'alawamyyaseen2@gmail.com' ? 'super_admin' : 'customer';

    const result = await db
      .insert(users)
      .values({ uid, email, name, avatarUrl, role })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, name, avatarUrl },
      })
      .returning();

    res.json({ user: sanitizeUser(result[0]) });
  } catch (error) {
    console.error('Auth sync error:', error);
    res.status(500).json({ error: 'Failed to synchronize account' });
  }
});

// Validate coupon
app.post('/api/coupons/validate', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      code: z.string().min(1).max(40),
      subtotal: z.number().nonnegative(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid coupon request' });
      return;
    }
    const normalized = parsed.data.code.trim().toUpperCase();
    const [found] = await db.select().from(coupons).where(eq(coupons.code, normalized));
    if (!found || !found.isActive) {
      res.status(404).json({ error: 'Coupon code is invalid or inactive' });
      return;
    }
    if (found.usageCount >= found.usageLimit) {
      res.status(400).json({ error: 'Coupon usage limit reached' });
      return;
    }
    if (parsed.data.subtotal < found.minOrderAmount) {
      res.status(400).json({
        error: `Minimum order of $${found.minOrderAmount} required for ${found.code}`,
      });
      return;
    }
    const discountAmount =
      found.discountType === 'percentage'
        ? Number(((parsed.data.subtotal * found.discountValue) / 100).toFixed(2))
        : Math.min(parsed.data.subtotal, found.discountValue);

    res.json({ coupon: found, discountAmount });
  } catch (error) {
    console.error('Coupon validation error:', error);
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});

// Public Guest Order Tracking (No Login Required)
app.get('/api/orders/track', async (req, res) => {
  try {
    await ensureSeeded();
    const raw = String(req.query.q || '').trim();
    if (!raw) {
      res.status(400).json({ error: 'Please enter an Order ID or phone number.' });
      return;
    }
    const qLower = raw.toLowerCase().replace(/^#/, '');
    const qDigits = phoneDigits(raw);
    const allOrders = await db.select().from(orders).orderBy(desc(orders.id));

    const matched = allOrders.filter((o) => {
      const orderNum = o.orderNumber.toLowerCase().replace(/^#/, '');
      const trackNum = (o.trackingNumber || '').toLowerCase();
      if (orderNum === qLower || orderNum.endsWith(qLower) || trackNum === qLower) {
        return true;
      }
      if (qDigits.length >= 7) {
        const custDigits = phoneDigits(o.customerPhone);
        const shipDigits = phoneDigits(o.shippingAddress?.phone || '');
        if (
          (custDigits && (custDigits === qDigits || custDigits.endsWith(qDigits.slice(-8)))) ||
          (shipDigits && (shipDigits === qDigits || shipDigits.endsWith(qDigits.slice(-8))))
        ) {
          return true;
        }
      }
      return false;
    });

    res.json({
      orders: matched.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        fulfillmentStatus: o.fulfillmentStatus,
        paymentStatus: o.paymentStatus,
        paymentMethod: o.paymentMethod,
        deliveryMethod: o.deliveryMethod,
        trackingNumber: o.trackingNumber,
        subtotal: o.subtotal,
        discountAmount: o.discountAmount,
        shippingAmount: o.shippingAmount,
        total: o.total,
        items: o.items,
        shippingCity: o.shippingAddress?.city || '',
        shippingCountry: o.shippingAddress?.country || '',
        createdAt: o.createdAt,
      })),
    });
  } catch (error) {
    console.error('Track order error:', error);
    res.status(500).json({ error: 'Unable to look up order status.' });
  }
});

// Create Order (Guest Checkout — No Login Required)
app.post('/api/orders', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const orderSchema = z.object({
      customerName: z.string().trim().min(2).max(120),
      customerEmail: z.string().trim().optional().default(''),
      customerPhone: z.string().trim().min(5).max(40),
      shippingAddress: z.object({
        fullName: z.string().trim().min(2),
        phone: z.string().trim().min(5),
        country: z.string().trim().min(2),
        city: z.string().trim().min(2),
        street: z.string().trim().min(3),
        postalCode: z.string().default('00000'),
      }),
      deliveryMethod: z.string().min(1),
      paymentMethod: z.string().min(1),
      couponCode: z.string().optional().default(''),
      items: z
        .array(
          z.object({
            productId: z.number().int().positive(),
            nameEn: z.string(),
            nameAr: z.string(),
            imageUrl: z.string(),
            price: z.number().positive(),
            quantity: z.number().int().positive(),
            color: z.string().optional(),
            size: z.string().optional(),
          }),
        )
        .min(1),
    });

    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete your name, phone number, and shipping address.' });
      return;
    }

    const data = parsed.data;
    const subtotal = Number(
      data.items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2),
    );

    let discountAmount = 0;
    let appliedCoupon = '';
    if (data.couponCode.trim()) {
      const code = data.couponCode.trim().toUpperCase();
      const [c] = await db.select().from(coupons).where(eq(coupons.code, code));
      if (c && c.isActive && subtotal >= c.minOrderAmount) {
        discountAmount =
          c.discountType === 'percentage'
            ? Number(((subtotal * c.discountValue) / 100).toFixed(2))
            : Math.min(subtotal, c.discountValue);
        appliedCoupon = c.code;
        await db
          .update(coupons)
          .set({ usageCount: c.usageCount + 1 })
          .where(eq(coupons.id, c.id));
      }
    }

    const shippingAmount = subtotal >= 100 ? 0 : data.deliveryMethod === 'express' ? 18 : 10;
    const total = Number(Math.max(0, subtotal - discountAmount + shippingAmount).toFixed(2));
    const randomNum = 10426 + Math.floor(Math.random() * 8900);
    const orderNumber = `#CHL-${randomNum}`;

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        userUid: req.user?.uid ?? 'guest',
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        deliveryMethod: data.deliveryMethod,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'cod' || data.paymentMethod === 'fawaterk' ? 'pending' : 'paid',
        fulfillmentStatus: 'pending',
        trackingNumber: `CHL-${Math.floor(100000 + Math.random() * 900000)}`,
        couponCode: appliedCoupon,
        subtotal,
        discountAmount,
        shippingAmount,
        total,
        items: data.items,
      })
      .returning();

    // Decrement stock & record inventory movement
    for (const line of data.items) {
      const [prod] = await db.select().from(products).where(eq(products.id, line.productId));
      if (prod) {
        const nextStock = Math.max(0, prod.stock - line.quantity);
        await db
          .update(products)
          .set({ stock: nextStock, soldCount: prod.soldCount + line.quantity })
          .where(eq(products.id, prod.id));
        await db.insert(inventoryMovements).values({
          productId: prod.id,
          productName: prod.nameEn,
          sku: prod.sku,
          changeAmount: -line.quantity,
          previousStock: prod.stock,
          newStock: nextStock,
          reason: `Order ${orderNumber}`,
          createdBy: 'Checkout',
        });
      }
    }

    res.status(201).json({ order: created });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Unable to place order right now.' });
  }
});

// Submit Customer Review
app.post('/api/reviews', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      productId: z.number().int().positive(),
      productName: z.string().min(1),
      customerName: z.string().min(2),
      customerEmail: z.string().email(),
      rating: z.number().int().min(1).max(5),
      title: z.string().min(2).max(120),
      comment: z.string().min(4).max(1000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all review fields.' });
      return;
    }
    const [created] = await db
      .insert(reviews)
      .values({ ...parsed.data, status: 'approved', isReported: false })
      .returning();
    res.status(201).json({ review: created });
  } catch (error) {
    console.error('Review create error:', error);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// Seller Application Onboarding
app.post('/api/sellers/apply', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      storeName: z.string().min(2).max(120),
      storeNameAr: z.string().optional().default(''),
      ownerName: z.string().min(2).max(120),
      email: z.string().email(),
      phone: z.string().min(5).max(40),
      categoryFocus: z.string().min(2),
      notes: z.string().optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please fill out all required seller details.' });
      return;
    }
    const [created] = await db
      .insert(sellers)
      .values({
        ...parsed.data,
        commissionRate: 12,
        verificationStatus: 'pending',
        walletBalance: 0,
      })
      .returning();
    res.status(201).json({ seller: created });
  } catch (error) {
    console.error('Seller application error:', error);
    res.status(500).json({ error: 'Failed to submit seller application' });
  }
});

// Support Ticket
app.post('/api/support-tickets', async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      userEmail: z.string().email(),
      subject: z.string().min(3).max(150),
      message: z.string().min(5).max(2000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid ticket submission' });
      return;
    }
    const [created] = await db.insert(supportTickets).values(parsed.data).returning();
    res.status(201).json({ ticket: created });
  } catch (error) {
    console.error('Support ticket error:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// --- ADMIN CRUD ROUTES (Staff Auth + Role Permissions) ---

// Products CRUD
app.post('/api/admin/products', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    await ensureSeeded();
    const p = req.body;
    const price = Number(p.price) || 0;
    const originalPrice = Number(p.originalPrice) || price;
    const discountPercent =
      originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
    const slug = (p.slug || p.nameEn || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 899);

    const [created] = await db
      .insert(products)
      .values({
        sku: p.sku || `CHL-${Math.floor(10000 + Math.random() * 89999)}`,
        barcode: p.barcode || '',
        slug,
        nameEn: p.nameEn,
        nameAr: p.nameAr || p.nameEn,
        descriptionEn: p.descriptionEn || '',
        descriptionAr: p.descriptionAr || '',
        brand: p.brand || 'CHILLROX',
        categorySlug: p.categorySlug || 'electronics',
        price,
        originalPrice,
        discountPercent,
        stock: Number(p.stock) || 0,
        status: p.status || 'active',
        condition: p.condition || 'new',
        isFeatured: Boolean(p.isFeatured),
        isBestSeller: Boolean(p.isBestSeller),
        isNewArrival: Boolean(p.isNewArrival),
        imageUrl: p.imageUrl || 'svg:laptop',
        galleryUrls: Array.isArray(p.galleryUrls) ? p.galleryUrls : [p.imageUrl || 'svg:laptop'],
        colors: Array.isArray(p.colors) ? p.colors : ['#101010', '#C69A45'],
        sizes: Array.isArray(p.sizes) ? p.sizes : ['Standard'],
        specs: Array.isArray(p.specs) ? p.specs : [],
      })
      .returning();
    res.status(201).json({ product: created });
  } catch (error) {
    console.error('Admin create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const p = req.body;
    const price = Number(p.price) || 0;
    const originalPrice = Number(p.originalPrice) || price;
    const discountPercent =
      originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

    const [updated] = await db
      .update(products)
      .set({
        sku: p.sku,
        barcode: p.barcode ?? '',
        nameEn: p.nameEn,
        nameAr: p.nameAr,
        descriptionEn: p.descriptionEn,
        descriptionAr: p.descriptionAr,
        brand: p.brand,
        categorySlug: p.categorySlug,
        price,
        originalPrice,
        discountPercent,
        stock: Number(p.stock),
        status: p.status,
        condition: p.condition,
        isFeatured: Boolean(p.isFeatured),
        isBestSeller: Boolean(p.isBestSeller),
        isNewArrival: Boolean(p.isNewArrival),
        imageUrl: p.imageUrl,
        colors: p.colors ?? ['#101010'],
        sizes: p.sizes ?? ['Standard'],
      })
      .where(eq(products.id, id))
      .returning();
    res.json({ product: updated });
  } catch (error) {
    console.error('Admin update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/admin/products/:id', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(products).where(eq(products.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Admin delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Categories CRUD
app.post('/api/admin/categories', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    const c = req.body;
    const slug = (c.slug || c.nameEn || 'category')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const [created] = await db
      .insert(categories)
      .values({
        slug,
        nameEn: c.nameEn,
        nameAr: c.nameAr || c.nameEn,
        parentId: c.parentId ? Number(c.parentId) : null,
        imageUrl: c.imageUrl || 'svg:laptop',
        sortOrder: Number(c.sortOrder) || 10,
        isActive: c.isActive !== false,
      })
      .returning();
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Category create error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.put('/api/admin/categories/:id', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const c = req.body;
    const [updated] = await db
      .update(categories)
      .set({
        nameEn: c.nameEn,
        nameAr: c.nameAr,
        parentId: c.parentId ? Number(c.parentId) : null,
        imageUrl: c.imageUrl,
        sortOrder: Number(c.sortOrder) || 0,
        isActive: Boolean(c.isActive),
      })
      .where(eq(categories.id, id))
      .returning();
    res.json({ category: updated });
  } catch (error) {
    console.error('Category update error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

app.delete('/api/admin/categories/:id', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    await db.delete(categories).where(eq(categories.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Category delete error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// Orders Admin Update
app.put('/api/admin/orders/:id', requireStaffAuth, requirePermission('orders'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { fulfillmentStatus, paymentStatus, trackingNumber } = req.body;
    const [updated] = await db
      .update(orders)
      .set({
        ...(fulfillmentStatus ? { fulfillmentStatus } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
      })
      .where(eq(orders.id, id))
      .returning();
    res.json({ order: updated });
  } catch (error) {
    console.error('Order update error:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// Inventory Adjust
app.post('/api/admin/inventory/adjust', requireStaffAuth, requirePermission('inventory'), async (req, res) => {
  try {
    const { productId, changeAmount, reason } = req.body;
    const [prod] = await db.select().from(products).where(eq(products.id, Number(productId)));
    if (!prod) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const delta = Number(changeAmount) || 0;
    const newStock = Math.max(0, prod.stock + delta);
    const [updated] = await db
      .update(products)
      .set({ stock: newStock })
      .where(eq(products.id, prod.id))
      .returning();
    const [movement] = await db
      .insert(inventoryMovements)
      .values({
        productId: prod.id,
        productName: prod.nameEn,
        sku: prod.sku,
        changeAmount: delta,
        previousStock: prod.stock,
        newStock,
        reason: reason || 'Manual Adjustment',
        createdBy: 'Admin',
      })
      .returning();
    res.json({ product: updated, movement });
  } catch (error) {
    console.error('Inventory adjust error:', error);
    res.status(500).json({ error: 'Failed to adjust inventory' });
  }
});

// Coupons CRUD
app.post('/api/admin/coupons', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    const c = req.body;
    const [created] = await db
      .insert(coupons)
      .values({
        code: String(c.code).trim().toUpperCase(),
        titleEn: c.titleEn,
        titleAr: c.titleAr || c.titleEn,
        discountType: c.discountType || 'percentage',
        discountValue: Number(c.discountValue) || 10,
        minOrderAmount: Number(c.minOrderAmount) || 0,
        usageLimit: Number(c.usageLimit) || 500,
        expiresAt: c.expiresAt || '2026-12-31',
        isActive: c.isActive !== false,
      })
      .returning();
    res.status(201).json({ coupon: created });
  } catch (error) {
    console.error('Coupon create error:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

app.put('/api/admin/coupons/:id', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(coupons)
      .set({ isActive: Boolean(req.body.isActive) })
      .where(eq(coupons.id, id))
      .returning();
    res.json({ coupon: updated });
  } catch (error) {
    console.error('Coupon update error:', error);
    res.status(500).json({ error: 'Failed to update coupon' });
  }
});

app.delete('/api/admin/coupons/:id', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    await db.delete(coupons).where(eq(coupons.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
});

// Discounts CRUD
app.post('/api/admin/discounts', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    const d = req.body;
    const [created] = await db
      .insert(discounts)
      .values({
        nameEn: d.nameEn,
        nameAr: d.nameAr || d.nameEn,
        categorySlug: d.categorySlug || 'all',
        discountPercent: Number(d.discountPercent) || 15,
        startsAt: d.startsAt || '2026-12-01',
        endsAt: d.endsAt || '2026-12-31',
        isActive: d.isActive !== false,
      })
      .returning();
    res.status(201).json({ discount: created });
  } catch {
    res.status(500).json({ error: 'Failed to create discount' });
  }
});

app.put('/api/admin/discounts/:id', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    const [updated] = await db
      .update(discounts)
      .set({ isActive: Boolean(req.body.isActive) })
      .where(eq(discounts.id, Number(req.params.id)))
      .returning();
    res.json({ discount: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update discount' });
  }
});

app.delete('/api/admin/discounts/:id', requireStaffAuth, requirePermission('promotions'), async (req, res) => {
  try {
    await db.delete(discounts).where(eq(discounts.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete discount' });
  }
});

// Shipping Zones CRUD
app.post('/api/admin/shipping', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const s = req.body;
    const [created] = await db
      .insert(shippingZones)
      .values({
        nameEn: s.nameEn,
        nameAr: s.nameAr || s.nameEn,
        countries: s.countries,
        carrier: s.carrier,
        rate: Number(s.rate) || 15,
        freeOver: Number(s.freeOver) || 100,
        estimatedDays: s.estimatedDays || '2-4 Days',
        isActive: true,
      })
      .returning();
    res.status(201).json({ zone: created });
  } catch {
    res.status(500).json({ error: 'Failed to create shipping zone' });
  }
});

app.put('/api/admin/shipping/:id', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const [updated] = await db
      .update(shippingZones)
      .set({
        isActive: Boolean(req.body.isActive),
        ...(req.body.rate !== undefined ? { rate: Number(req.body.rate) } : {}),
      })
      .where(eq(shippingZones.id, Number(req.params.id)))
      .returning();
    res.json({ zone: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update shipping zone' });
  }
});

// Reviews Moderation
app.put('/api/admin/reviews/:id', requireStaffAuth, requirePermission('products'), async (req, res) => {
  try {
    const [updated] = await db
      .update(reviews)
      .set({
        ...(req.body.status ? { status: req.body.status } : {}),
        ...(req.body.isReported !== undefined ? { isReported: Boolean(req.body.isReported) } : {}),
      })
      .where(eq(reviews.id, Number(req.params.id)))
      .returning();
    res.json({ review: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update review' });
  }
});

// Banners & Promotional Sections CRUD
app.post('/api/admin/banners', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const schema = z.object({
      placement: z.string().trim().min(1).max(60).default('promo'),
      titleEn: z.string().trim().min(1).max(200),
      titleAr: z.string().trim().max(200).optional().default(''),
      subtitleEn: z.string().trim().max(400).optional().default(''),
      subtitleAr: z.string().trim().max(400).optional().default(''),
      badgeEn: z.string().trim().max(80).optional().default(''),
      badgeAr: z.string().trim().max(80).optional().default(''),
      ctaEn: z.string().trim().max(80).optional().default('Shop Now'),
      ctaAr: z.string().trim().max(80).optional().default('تسوق الآن'),
      ctaLink: z.string().trim().max(300).optional().default('/products'),
      imageUrl: z.string().trim().optional().default('/src/assets/images/hero_chillrox_showcase_1797008582155.jpg'),
      isActive: z.boolean().optional().default(true),
      sortOrder: z.number().int().optional().default(10),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid banner details and title.' });
      return;
    }
    const b = parsed.data;
    if (!isSafeImageUrl(b.imageUrl)) {
      res.status(400).json({ error: 'Invalid image format. Upload PNG/JPG/WEBP or use a valid image URL.' });
      return;
    }

    const [created] = await db
      .insert(banners)
      .values({
        placement: b.placement,
        titleEn: b.titleEn,
        titleAr: b.titleAr || b.titleEn,
        subtitleEn: b.subtitleEn,
        subtitleAr: b.subtitleAr || b.subtitleEn,
        badgeEn: b.badgeEn,
        badgeAr: b.badgeAr || b.badgeEn,
        ctaEn: b.ctaEn || 'Shop Now',
        ctaAr: b.ctaAr || 'تسوق الآن',
        ctaLink: b.ctaLink || '/products',
        imageUrl: b.imageUrl,
        isActive: b.isActive,
        sortOrder: b.sortOrder,
      })
      .returning();
    res.status(201).json({ banner: created });
  } catch (error) {
    console.error('Banner create error:', error);
    res.status(500).json({ error: 'Failed to create banner' });
  }
});

app.put('/api/admin/banners/:id', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    if (b.imageUrl !== undefined && !isSafeImageUrl(String(b.imageUrl))) {
      res.status(400).json({ error: 'Invalid image format. Upload PNG/JPG/WEBP or use a valid URL.' });
      return;
    }

    const [updated] = await db
      .update(banners)
      .set({
        ...(b.placement !== undefined ? { placement: String(b.placement).trim() } : {}),
        ...(b.titleEn !== undefined ? { titleEn: String(b.titleEn) } : {}),
        ...(b.titleAr !== undefined ? { titleAr: String(b.titleAr) } : {}),
        ...(b.subtitleEn !== undefined ? { subtitleEn: String(b.subtitleEn) } : {}),
        ...(b.subtitleAr !== undefined ? { subtitleAr: String(b.subtitleAr) } : {}),
        ...(b.badgeEn !== undefined ? { badgeEn: String(b.badgeEn) } : {}),
        ...(b.badgeAr !== undefined ? { badgeAr: String(b.badgeAr) } : {}),
        ...(b.ctaEn !== undefined ? { ctaEn: String(b.ctaEn) } : {}),
        ...(b.ctaAr !== undefined ? { ctaAr: String(b.ctaAr) } : {}),
        ...(b.ctaLink !== undefined ? { ctaLink: String(b.ctaLink) } : {}),
        ...(b.imageUrl !== undefined ? { imageUrl: String(b.imageUrl).trim() } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
        ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
      })
      .where(eq(banners.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Banner not found' });
      return;
    }
    res.json({ banner: updated });
  } catch (error) {
    console.error('Banner update error:', error);
    res.status(500).json({ error: 'Failed to update banner' });
  }
});

app.post('/api/admin/banners/reorder', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const schema = z.object({ orderedIds: z.array(z.number().int().positive()).min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid reorder payload' });
      return;
    }
    for (let i = 0; i < parsed.data.orderedIds.length; i++) {
      await db
        .update(banners)
        .set({ sortOrder: i + 1 })
        .where(eq(banners.id, parsed.data.orderedIds[i]));
    }
    const allBanners = await db.select().from(banners).orderBy(banners.sortOrder, banners.id);
    res.json({ banners: allBanners });
  } catch (error) {
    console.error('Banner reorder error:', error);
    res.status(500).json({ error: 'Failed to reorder banners' });
  }
});

app.delete('/api/admin/banners/:id', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(banners).where(eq(banners.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Banner delete error:', error);
    res.status(500).json({ error: 'Failed to delete banner' });
  }
});

// Role Permissions
app.put('/api/admin/roles/:id', requireStaffAuth, requirePermission('users'), async (req, res) => {
  try {
    const [updated] = await db
      .update(rolePermissions)
      .set({ permissions: req.body.permissions, updatedAt: new Date() })
      .where(eq(rolePermissions.id, Number(req.params.id)))
      .returning();
    res.json({ role: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update role permissions' });
  }
});

// Admin Staff Creation (Super Admin / Users permission)
app.post('/api/admin/staff', requireStaffAuth, requirePermission('users'), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(6).max(100),
      role: z.enum(VALID_STAFF_ROLES).default('admin'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid name, phone, password (min 6), and role are required.' });
      return;
    }
    const { name, phone, password, role } = parsed.data;
    const norm = normalizePhone(phone);
    const allUsers = await db.select().from(users);
    if (allUsers.some((u) => normalizePhone(u.phone) === norm && u.passwordHash)) {
      res.status(409).json({ error: 'Phone number already exists.' });
      return;
    }
    const [created] = await db
      .insert(users)
      .values({
        uid: `staff-${crypto.randomUUID()}`,
        email: '',
        name,
        phone,
        passwordHash: hashPassword(password),
        role,
        status: 'active',
        avatarUrl: '',
        addresses: [],
      })
      .returning();
    res.status(201).json({ customer: sanitizeUser(created) });
  } catch (error) {
    console.error('Admin create staff error:', error);
    res.status(500).json({ error: 'Failed to add staff user' });
  }
});

// Seller verification update
app.put('/api/admin/sellers/:id', requireStaffAuth, requirePermission('vendors'), async (req, res) => {
  try {
    const [updated] = await db
      .update(sellers)
      .set({
        ...(req.body.verificationStatus ? { verificationStatus: req.body.verificationStatus } : {}),
        ...(req.body.commissionRate !== undefined
          ? { commissionRate: Number(req.body.commissionRate) }
          : {}),
      })
      .where(eq(sellers.id, Number(req.params.id)))
      .returning();
    res.json({ seller: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update seller' });
  }
});

// Customer / Staff status & role update
app.put('/api/admin/customers/:id', requireStaffAuth, requirePermission('customers'), async (req, res) => {
  try {
    const [updated] = await db
      .update(users)
      .set({
        ...(req.body.status ? { status: req.body.status } : {}),
        ...(req.body.role ? { role: req.body.role } : {}),
      })
      .where(eq(users.id, Number(req.params.id)))
      .returning();
    res.json({ customer: updated ? sanitizeUser(updated) : null });
  } catch {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Admin Change Password
app.put('/api/admin/change-password', requireStaffAuth, async (req: StaffAuthRequest, res) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(6).max(100),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const { currentPassword, newPassword } = parsed.data;
    const [dbUser] = await db.select().from(users).where(eq(users.id, req.staffUser!.id));
    if (!dbUser || !dbUser.passwordHash || !verifyPassword(currentPassword, dbUser.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    await db
      .update(users)
      .set({ passwordHash: hashPassword(newPassword) })
      .where(eq(users.id, dbUser.id));

    res.json({ ok: true });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password.' });
  }
});

// Store Settings
app.put('/api/admin/settings', requireStaffAuth, requirePermission('settings'), async (req, res) => {
  try {
    const [updated] = await db
      .insert(storeSettings)
      .values({ key: 'general', value: req.body })
      .onConflictDoUpdate({
        target: storeSettings.key,
        set: { value: req.body },
      })
      .returning();
    res.json({ settings: updated.value });
  } catch {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Fawaterk Payment Gateway: Create Invoice Link
app.post('/api/payments/fawaterk/create-invoice', async (req, res) => {
  try {
    const apiKey = process.env['FAWATERK_API_KEY'];
    if (!apiKey) {
      res.status(400).json({ error: 'FAWATERK_API_KEY is not configured in .env' });
      return;
    }

    const orderId = Number(req.body?.orderId);
    if (!orderId) {
      res.status(400).json({ error: 'Valid orderId is required.' });
      return;
    }

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const env = process.env['FAWATERK_ENV'] === 'production' ? 'app' : 'staging';
    const baseUrl = process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`;
    const nameParts = (order.customerName || 'Customer').trim().split(/\s+/);
    const firstName = nameParts[0] || 'Customer';
    const lastName = nameParts.slice(1).join(' ') || 'CHILLROX';
    const addr = (order.shippingAddress as { street?: string; city?: string } | null) || {};
    const orderItems = (order.items as Array<{ nameEn?: string; price?: number; quantity?: number }>) || [];

    const payload = {
      cartTotal: String(Number(order.total).toFixed(2)),
      currency: 'EGP',
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: order.customerEmail || 'customer@chillrox.com',
        phone: order.customerPhone || '01000000000',
        address: [addr.street, addr.city].filter(Boolean).join(', ') || 'Cairo, Egypt',
      },
      redirectionUrls: {
        successUrl: `${baseUrl}/?payment=success&order=${encodeURIComponent(order.orderNumber)}`,
        failUrl: `${baseUrl}/?payment=failed&order=${encodeURIComponent(order.orderNumber)}`,
        pendingUrl: `${baseUrl}/?payment=pending&order=${encodeURIComponent(order.orderNumber)}`,
      },
      cartItems: orderItems.map((it) => ({
        name: it.nameEn || 'Product',
        price: String(Number(it.price || 0).toFixed(2)),
        quantity: String(it.quantity || 1),
      })),
      payLoad: { orderId: order.id, orderNumber: order.orderNumber },
    };

    const fwRes = await fetch(`https://${env}.fawaterk.com/api/v2/createInvoiceLink`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const fwData = (await fwRes.json()) as {
      status?: string;
      message?: string;
      data?: { url?: string; invoiceKey?: string };
    };

    if (!fwRes.ok || !fwData?.data?.url) {
      res.status(502).json({ error: fwData?.message || 'Fawaterk invoice creation failed' });
      return;
    }

    res.json({ url: fwData.data.url, invoiceKey: fwData.data.invoiceKey });
  } catch (error) {
    console.error('Fawaterk create-invoice error:', error);
    res.status(500).json({ error: 'Failed to create Fawaterk payment link' });
  }
});

// Fawaterk Payment Gateway: Webhook Callback
app.post('/api/payments/fawaterk/webhook', async (req, res) => {
  try {
    const body = req.body as {
      invoice_status?: string;
      payLoad?: { orderId?: number } | string;
    };
    const parsedPayload =
      typeof body.payLoad === 'string'
        ? (JSON.parse(body.payLoad) as { orderId?: number })
        : body.payLoad;
    const orderId = Number(parsedPayload?.orderId);

    if (orderId && body.invoice_status === 'paid') {
      await db.update(orders).set({ paymentStatus: 'paid' }).where(eq(orders.id, orderId));
    }
    res.json({ received: true });
  } catch (error) {
    console.error('Fawaterk webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Clear all demo/dummy data while preserving admin accounts & general settings
app.post('/api/admin/clear-demo-data', requireStaffAuth, requirePermission('settings'), async (_req, res) => {
  try {
    await db.delete(reviews);
    await db.delete(inventoryMovements);
    await db.delete(orders);
    await db.delete(coupons);
    await db.delete(discounts);
    await db.delete(banners);
    await db.delete(products);
    await db.delete(categories);
    await db.delete(supportTickets);
    await db.delete(sellers);
    await db.delete(shippingZones);
    await db.delete(users).where(eq(users.role, 'customer'));

    await db
      .insert(storeSettings)
      .values({ key: 'demo_cleared', value: { cleared: true, clearedAt: new Date().toISOString() } })
      .onConflictDoUpdate({
        target: storeSettings.key,
        set: { value: { cleared: true, clearedAt: new Date().toISOString() } },
      });

    res.json({ ok: true });
  } catch (error) {
    console.error('Clear demo data error:', error);
    res.status(500).json({ error: 'Failed to clear demo data' });
  }
});

async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CHILLROX server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env['VERCEL']) {
  startServer();
}

export { app };
export default app;
