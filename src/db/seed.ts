import crypto from 'node:crypto';
import { count, eq } from 'drizzle-orm';
import { db, ensureDbReady } from './index.ts';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}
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
  users,
} from './schema.ts';
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_DISCOUNTS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_ROLES,
  SEED_SELLERS,
  SEED_SHIPPING_ZONES,
  SEED_USERS,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      await ensureDbReady();
      const [clearedSetting] = await db
        .select()
        .from(storeSettings)
        .where(eq(storeSettings.key, 'demo_cleared'));
      if ((clearedSetting?.value as { cleared?: boolean } | undefined)?.cleared) {
        return;
      }
      const [{ value: prodCount }] = await db.select({ value: count() }).from(products);
      if (Number(prodCount) > 0) {
        return;
      }

      await db.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing();
      await db.insert(sellers).values(SEED_SELLERS).onConflictDoNothing();
      await db
        .insert(users)
        .values(
          SEED_USERS.map((u) =>
            u.uid === 'demo-admin' ? { ...u, passwordHash: hashPassword('01228495250') } : u,
          ),
        )
        .onConflictDoNothing();

      const insertedProducts = await db
        .insert(products)
        .values(SEED_PRODUCTS)
        .onConflictDoNothing()
        .returning();

      await db.insert(orders).values(SEED_ORDERS).onConflictDoNothing();
      await db.insert(coupons).values(SEED_COUPONS).onConflictDoNothing();
      await db.insert(discounts).values(SEED_DISCOUNTS).onConflictDoNothing();
      await db.insert(shippingZones).values(SEED_SHIPPING_ZONES).onConflictDoNothing();
      await db.insert(reviews).values(SEED_REVIEWS).onConflictDoNothing();
      await db.insert(banners).values(SEED_BANNERS).onConflictDoNothing();
      await db.insert(rolePermissions).values(SEED_ROLES).onConflictDoNothing();

      if (insertedProducts.length > 0) {
        await db.insert(inventoryMovements).values(
          insertedProducts.slice(0, 4).map((p) => ({
            productId: p.id,
            productName: p.nameEn,
            sku: p.sku,
            changeAmount: p.stock,
            previousStock: 0,
            newStock: p.stock,
            reason: 'Initial Warehouse Intake',
            createdBy: 'System',
          })),
        );
      }

      await db
        .insert(storeSettings)
        .values({
          key: 'general',
          value: {
            storeName: 'CHILLROX',
            taglineEn: 'Your World, Delivered.',
            taglineAr: 'عالمك، بين يديك.',
            supportEmail: 'concierge@chillrox.com',
            supportPhone: '+20 10 9231 4401',
            defaultCurrency: 'EGP',
            defaultLanguage: 'en',
            taxRatePercent: 5,
            freeShippingThreshold: 100,
            enableCod: true,
            enableCardDemo: true,
            seoTitle: 'CHILLROX — Your World, Delivered.',
            seoDescription: 'Luxury electronics, gaming, fashion, and lifestyle storefront.',
            notifyOnOrder: true,
            notifyLowStock: true,
            twoFactorAdmin: false,
          },
        })
        .onConflictDoNothing();
    } catch (error) {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw error;
    }
  })();

  return seedPromise;
}
