var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// firebase-applet-config.json
var firebase_applet_config_default;
var init_firebase_applet_config = __esm({
  "firebase-applet-config.json"() {
    firebase_applet_config_default = {
      projectId: "reliable-chassis-nlhpf",
      appId: "1:347409775282:web:c1e4e09b15ad83210667ab",
      apiKey: "AIzaSyDQZJazJTpiCSr6qRhmi4baIlfBExCo8TY",
      authDomain: "reliable-chassis-nlhpf.firebaseapp.com",
      storageBucket: "reliable-chassis-nlhpf.firebasestorage.app",
      messagingSenderId: "347409775282",
      measurementId: "",
      oAuthClientId: "347409775282-s50iog97qr42btsp411lv57k251vl2p7.apps.googleusercontent.com",
      recaptchaSiteKey: ""
    };
  }
});

// src/lib/firebase-admin.ts
var firebase_admin_exports = {};
__export(firebase_admin_exports, {
  adminAuth: () => adminAuth
});
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
var adminApp, adminAuth;
var init_firebase_admin = __esm({
  "src/lib/firebase-admin.ts"() {
    init_firebase_applet_config();
    adminApp = getApps().length ? getApp() : initializeApp({
      projectId: firebase_applet_config_default.projectId
    });
    adminAuth = getAuth(adminApp);
  }
});

// server.ts
import "dotenv/config";
import express from "express";
import crypto2 from "node:crypto";
import path from "path";
import { fileURLToPath } from "url";
import { desc, eq as eq2 } from "drizzle-orm";
import { z } from "zod";

// src/db/index.ts
import "dotenv/config";
import { createRequire } from "node:module";
import { drizzle } from "drizzle-orm/node-postgres";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  banners: () => banners,
  categories: () => categories,
  coupons: () => coupons,
  discounts: () => discounts,
  inventoryMovements: () => inventoryMovements,
  orders: () => orders,
  products: () => products,
  reviews: () => reviews,
  rolePermissions: () => rolePermissions,
  sellers: () => sellers,
  shippingZones: () => shippingZones,
  storeSettings: () => storeSettings,
  supportTickets: () => supportTickets,
  users: () => users
});
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull().default("Customer"),
  role: text("role").notNull().default("customer"),
  avatarUrl: text("avatar_url").notNull().default(""),
  phone: text("phone").notNull().default(""),
  passwordHash: text("password_hash").notNull().default(""),
  status: text("status").notNull().default("active"),
  addresses: jsonb("addresses").$type().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow()
});
var sellers = pgTable("sellers", {
  id: serial("id").primaryKey(),
  storeName: text("store_name").notNull(),
  storeNameAr: text("store_name_ar").notNull().default(""),
  ownerName: text("owner_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  categoryFocus: text("category_focus").notNull().default("electronics"),
  commissionRate: doublePrecision("commission_rate").notNull().default(12),
  verificationStatus: text("verification_status").notNull().default("pending"),
  walletBalance: doublePrecision("wallet_balance").notNull().default(0),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  parentId: integer("parent_id"),
  imageUrl: text("image_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var products = pgTable("products", {
  id: serial("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  barcode: text("barcode").notNull().default(""),
  slug: text("slug").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  brand: text("brand").notNull(),
  categorySlug: text("category_slug").notNull(),
  price: doublePrecision("price").notNull(),
  originalPrice: doublePrecision("original_price").notNull(),
  discountPercent: integer("discount_percent").notNull().default(0),
  stock: integer("stock").notNull().default(0),
  status: text("status").notNull().default("active"),
  condition: text("condition").notNull().default("new"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isNewArrival: boolean("is_new_arrival").notNull().default(false),
  rating: doublePrecision("rating").notNull().default(4.8),
  reviewCount: integer("review_count").notNull().default(0),
  soldCount: integer("sold_count").notNull().default(0),
  imageUrl: text("image_url").notNull(),
  galleryUrls: jsonb("gallery_urls").$type().notNull().default([]),
  colors: jsonb("colors").$type().notNull().default([]),
  sizes: jsonb("sizes").$type().notNull().default([]),
  specs: jsonb("specs").$type().notNull().default([]),
  vendorId: integer("vendor_id").references(() => sellers.id),
  createdAt: timestamp("created_at").defaultNow()
});
var orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userUid: text("user_uid").notNull().default("guest"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull().default(""),
  shippingAddress: jsonb("shipping_address").$type().notNull(),
  deliveryMethod: text("delivery_method").notNull().default("express"),
  paymentMethod: text("payment_method").notNull().default("card"),
  paymentStatus: text("payment_status").notNull().default("paid"),
  fulfillmentStatus: text("fulfillment_status").notNull().default("pending"),
  trackingNumber: text("tracking_number").notNull().default(""),
  couponCode: text("coupon_code").notNull().default(""),
  subtotal: doublePrecision("subtotal").notNull(),
  discountAmount: doublePrecision("discount_amount").notNull().default(0),
  shippingAmount: doublePrecision("shipping_amount").notNull().default(0),
  total: doublePrecision("total").notNull(),
  items: jsonb("items").$type().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow()
});
var inventoryMovements = pgTable("inventory_movements", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  sku: text("sku").notNull(),
  changeAmount: integer("change_amount").notNull(),
  previousStock: integer("previous_stock").notNull(),
  newStock: integer("new_stock").notNull(),
  reason: text("reason").notNull(),
  createdBy: text("created_by").notNull().default("Admin"),
  createdAt: timestamp("created_at").defaultNow()
});
var coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  discountType: text("discount_type").notNull().default("percentage"),
  discountValue: doublePrecision("discount_value").notNull(),
  minOrderAmount: doublePrecision("min_order_amount").notNull().default(0),
  usageLimit: integer("usage_limit").notNull().default(500),
  usageCount: integer("usage_count").notNull().default(0),
  expiresAt: text("expires_at").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var discounts = pgTable("discounts", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  categorySlug: text("category_slug").notNull().default("all"),
  discountPercent: integer("discount_percent").notNull(),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  countries: text("countries").notNull(),
  carrier: text("carrier").notNull(),
  rate: doublePrecision("rate").notNull(),
  freeOver: doublePrecision("free_over").notNull().default(100),
  estimatedDays: text("estimated_days").notNull(),
  isActive: boolean("is_active").notNull().default(true)
});
var reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  comment: text("comment").notNull(),
  status: text("status").notNull().default("approved"),
  isReported: boolean("is_reported").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow()
});
var banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  placement: text("placement").notNull(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  subtitleEn: text("subtitle_en").notNull(),
  subtitleAr: text("subtitle_ar").notNull(),
  badgeEn: text("badge_en").notNull().default(""),
  badgeAr: text("badge_ar").notNull().default(""),
  ctaEn: text("cta_en").notNull().default("Shop Now"),
  ctaAr: text("cta_ar").notNull().default("\u062A\u0633\u0648\u0642 \u0627\u0644\u0622\u0646"),
  ctaLink: text("cta_link").notNull().default("/products"),
  imageUrl: text("image_url").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0)
});
var rolePermissions = pgTable("role_permissions", {
  id: serial("id").primaryKey(),
  roleKey: text("role_key").notNull().unique(),
  roleNameEn: text("role_name_en").notNull(),
  roleNameAr: text("role_name_ar").notNull(),
  permissions: jsonb("permissions").$type().notNull(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var storeSettings = pgTable("store_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: jsonb("value").$type().notNull()
});
var supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  userEmail: text("user_email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").defaultNow()
});

// src/db/appwriteDb.ts
import { Client, ID, Query, TablesDB } from "node-appwrite";
var TABLE_NAMES = [
  "products",
  "categories",
  "banners",
  "reviews",
  "coupons",
  "discounts",
  "shipping_zones",
  "orders",
  "users",
  "inventory_movements",
  "role_permissions",
  "sellers",
  "store_settings",
  "support_tickets"
];
var UNIQUE_KEYS = {
  products: ["id", "slug", "sku"],
  categories: ["id", "slug"],
  banners: ["id"],
  reviews: ["id"],
  coupons: ["id", "code"],
  discounts: ["id"],
  shipping_zones: ["id"],
  orders: ["id", "orderNumber"],
  users: ["id", "uid"],
  inventory_movements: ["id"],
  role_permissions: ["id", "roleKey"],
  sellers: ["id", "slug"],
  store_settings: ["key"],
  support_tickets: ["id", "ticketNumber"]
};
var tableColMap = /* @__PURE__ */ new Map();
for (const val of Object.values(schema_exports)) {
  if (val && typeof val === "object") {
    const tableName = val[Symbol.for("drizzle:Name")];
    if (tableName) {
      const colMap = {};
      for (const [jsKey, colObj] of Object.entries(val)) {
        if (colObj && typeof colObj === "object" && "name" in colObj) {
          colMap[colObj.name] = jsKey;
        }
      }
      tableColMap.set(tableName, colMap);
    }
  }
}
function getTableName(table) {
  return table[Symbol.for("drizzle:Name")];
}
function resolveColJsKey(tableName, col) {
  const sqlName = col?.name || "";
  return tableColMap.get(tableName)?.[sqlName] || sqlName;
}
function parseEq(tableName, expr) {
  const chunks = expr?.queryChunks;
  if (!Array.isArray(chunks) || chunks.length < 4) return null;
  const col = chunks[1];
  const rawVal = chunks[3];
  const value = rawVal && typeof rawVal === "object" && "value" in rawVal ? rawVal.value : rawVal;
  return { key: resolveColJsKey(tableName, col), value };
}
function parseOrderItem(tableName, item) {
  if (!item || typeof item !== "object") return null;
  if ("name" in item) {
    return { key: resolveColJsKey(tableName, item), desc: false };
  }
  const chunks = item.queryChunks;
  if (Array.isArray(chunks) && chunks.length >= 2) {
    const col = chunks[1];
    const tail = chunks[2];
    const isDesc = Boolean(tail?.value?.some((s) => s.toLowerCase().includes("desc")));
    return { key: resolveColJsKey(tableName, col), desc: isDesc };
  }
  return null;
}
function getClient() {
  const endpoint = process.env["APPWRITE_ENDPOINT"] || "https://fra.cloud.appwrite.io/v1";
  const projectId = process.env["APPWRITE_PROJECT_ID"] || "6b1c4066003ae8bcb6fe";
  const apiKey = process.env["APPWRITE_API_KEY"] || "standard_26bbc1f650e950fb8e91684b65c927692065d312a85703c77096b0c9368d750e68255296ba210d0cd893af00886c722ba7134fa6ac1deecced200acb674645267c39c708311baeeefaa87c2016314cb39249de043ddfad283e2c1d37c3b617a01f678aa7659ea7e9f1875ff198de6ea61a6dda4ea3bce7422c37f9d5820ad4de";
  const databaseId = process.env["APPWRITE_DATABASE_ID"] || "chillrox";
  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  return { tablesDb: new TablesDB(client), databaseId };
}
var readyPromise = null;
async function waitForColumns(tablesDb, databaseId, tableId) {
  for (let i = 0; i < 30; i++) {
    const tbl = await tablesDb.getTable({ databaseId, tableId });
    const cols = tbl.columns || [];
    const hasRecordId = cols.some((a) => a.key === "recordId" && a.status === "available");
    const hasPayload = cols.some((a) => a.key === "payload" && a.status === "available");
    if (hasRecordId && hasPayload) return;
    await new Promise((r) => setTimeout(r, 400));
  }
}
async function ensureAppwriteReady() {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    const { tablesDb, databaseId } = getClient();
    try {
      await tablesDb.get({ databaseId });
    } catch {
      await tablesDb.create({ databaseId, name: "CHILLROX" });
    }
    for (const tableId of TABLE_NAMES) {
      let exists = false;
      try {
        await tablesDb.getTable({ databaseId, tableId });
        exists = true;
      } catch {
        exists = false;
      }
      if (!exists) {
        await tablesDb.createTable({ databaseId, tableId, name: tableId });
        await tablesDb.createIntegerColumn({ databaseId, tableId, key: "recordId", required: false });
        await tablesDb.createStringColumn({
          databaseId,
          tableId,
          key: "payload",
          size: 1e6,
          required: true
        });
        await waitForColumns(tablesDb, databaseId, tableId);
      }
    }
  })().catch((err) => {
    readyPromise = null;
    throw err;
  });
  return readyPromise;
}
async function listCollection(tableName) {
  await ensureAppwriteReady();
  const { tablesDb, databaseId } = getClient();
  const res = await tablesDb.listRows({
    databaseId,
    tableId: tableName,
    queries: [Query.limit(5e3)]
  });
  return res.rows.map((doc) => {
    const raw = doc;
    return {
      docId: raw.$id,
      recordId: raw.recordId ?? null,
      data: JSON.parse(raw.payload)
    };
  });
}
function applyDefaults(tableName, row) {
  const copy = { ...row };
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (tableName !== "store_settings") {
    if (copy.createdAt === void 0 && tableColMap.get(tableName)?.["created_at"]) {
      copy.createdAt = now;
    }
    if (copy.updatedAt === void 0 && tableColMap.get(tableName)?.["updated_at"]) {
      copy.updatedAt = now;
    }
  }
  return copy;
}
function createAppwriteDb() {
  return {
    select(projection) {
      const isCount = Boolean(projection && "value" in projection);
      return {
        from(table) {
          const tableName = getTableName(table);
          let whereExpr = null;
          let orderExprs = [];
          const execute = async () => {
            const docs = await listCollection(tableName);
            let rows = docs.map((d) => d.data);
            if (whereExpr) {
              const cond = parseEq(tableName, whereExpr);
              if (cond) {
                rows = rows.filter((r) => r[cond.key] === cond.value);
              }
            }
            if (isCount) {
              return [{ value: rows.length }];
            }
            if (orderExprs.length > 0) {
              const parsedOrders = orderExprs.map((o) => parseOrderItem(tableName, o)).filter((x) => Boolean(x));
              rows.sort((a, b) => {
                for (const ord of parsedOrders) {
                  const av = a[ord.key];
                  const bv = b[ord.key];
                  if (av === bv) continue;
                  if (av === void 0 || av === null) return 1;
                  if (bv === void 0 || bv === null) return -1;
                  const cmp = av < bv ? -1 : 1;
                  return ord.desc ? -cmp : cmp;
                }
                return 0;
              });
            }
            return rows;
          };
          const builder = {
            where(expr) {
              whereExpr = expr;
              return builder;
            },
            orderBy(...exprs) {
              orderExprs = exprs;
              return builder;
            },
            then(onfulfilled, onrejected) {
              return execute().then(onfulfilled, onrejected);
            }
          };
          return builder;
        }
      };
    },
    insert(table) {
      const tableName = getTableName(table);
      return {
        values(input) {
          const items = Array.isArray(input) ? input : [input];
          let conflictMode = "none";
          let conflictTarget = null;
          let conflictSet = null;
          const execute = async () => {
            await ensureAppwriteReady();
            const { tablesDb, databaseId } = getClient();
            const existingDocs = await listCollection(tableName);
            let maxId = existingDocs.reduce((m, d) => {
              const idVal = Number(d.data.id ?? d.recordId ?? 0);
              return idVal > m ? idVal : m;
            }, 0);
            const results = [];
            const uniqueCols = UNIQUE_KEYS[tableName] || ["id"];
            for (const rawItem of items) {
              const item = applyDefaults(tableName, rawItem);
              let matchedDoc;
              if (conflictMode === "update" && conflictTarget) {
                const targetKey = resolveColJsKey(tableName, conflictTarget);
                matchedDoc = existingDocs.find((d) => d.data[targetKey] === item[targetKey]);
              } else if (conflictMode === "ignore") {
                matchedDoc = existingDocs.find(
                  (d) => uniqueCols.some((k) => item[k] !== void 0 && item[k] !== "" && d.data[k] === item[k])
                );
              }
              if (matchedDoc) {
                if (conflictMode === "ignore") {
                  continue;
                }
                if (conflictMode === "update" && conflictSet) {
                  const updated = { ...matchedDoc.data, ...conflictSet };
                  await tablesDb.updateRow({
                    databaseId,
                    tableId: tableName,
                    rowId: matchedDoc.docId,
                    data: { payload: JSON.stringify(updated) }
                  });
                  matchedDoc.data = updated;
                  results.push(updated);
                  continue;
                }
              }
              if (tableName !== "store_settings" && item.id === void 0) {
                maxId += 1;
                item.id = maxId;
              }
              const recordId = typeof item.id === "number" ? item.id : null;
              const created = await tablesDb.createRow({
                databaseId,
                tableId: tableName,
                rowId: ID.unique(),
                data: {
                  recordId,
                  payload: JSON.stringify(item)
                }
              });
              existingDocs.push({ docId: created.$id, recordId, data: item });
              results.push(item);
            }
            return results;
          };
          const builder = {
            onConflictDoNothing() {
              conflictMode = "ignore";
              return builder;
            },
            onConflictDoUpdate(opts) {
              conflictMode = "update";
              conflictTarget = opts.target;
              conflictSet = opts.set;
              return builder;
            },
            returning() {
              return execute();
            },
            then(onfulfilled, onrejected) {
              return execute().then(onfulfilled, onrejected);
            }
          };
          return builder;
        }
      };
    },
    update(table) {
      const tableName = getTableName(table);
      return {
        set(fields) {
          let whereExpr = null;
          const execute = async () => {
            await ensureAppwriteReady();
            const { tablesDb, databaseId } = getClient();
            const docs = await listCollection(tableName);
            const cond = whereExpr ? parseEq(tableName, whereExpr) : null;
            const targets = cond ? docs.filter((d) => d.data[cond.key] === cond.value) : docs;
            const updatedRows = [];
            for (const doc of targets) {
              const updated = { ...doc.data, ...fields };
              await tablesDb.updateRow({
                databaseId,
                tableId: tableName,
                rowId: doc.docId,
                data: { payload: JSON.stringify(updated) }
              });
              updatedRows.push(updated);
            }
            return updatedRows;
          };
          const builder = {
            where(expr) {
              whereExpr = expr;
              return builder;
            },
            returning() {
              return execute();
            },
            then(onfulfilled, onrejected) {
              return execute().then(onfulfilled, onrejected);
            }
          };
          return builder;
        }
      };
    },
    delete(table) {
      const tableName = getTableName(table);
      let whereExpr = null;
      const execute = async () => {
        await ensureAppwriteReady();
        const { tablesDb, databaseId } = getClient();
        const docs = await listCollection(tableName);
        const cond = whereExpr ? parseEq(tableName, whereExpr) : null;
        const targets = cond ? docs.filter((d) => d.data[cond.key] === cond.value) : docs;
        for (const doc of targets) {
          await tablesDb.deleteRow({ databaseId, tableId: tableName, rowId: doc.docId });
        }
      };
      const builder = {
        where(expr) {
          whereExpr = expr;
          return builder;
        },
        then(onfulfilled, onrejected) {
          return execute().then(onfulfilled, onrejected);
        }
      };
      return builder;
    }
  };
}

// src/db/index.ts
var useExternalPostgres = Boolean(process.env["SQL_HOST"]);
var useAppwrite = !useExternalPostgres && (Boolean(process.env["APPWRITE_PROJECT_ID"] && process.env["APPWRITE_API_KEY"]) || Boolean(process.env["VERCEL"]));
var createPool = () => {
  if (!global._postgresPool) {
    const require2 = createRequire(import.meta.url);
    const { Pool } = require2("pg");
    global._postgresPool = new Pool({
      host: process.env["SQL_HOST"],
      user: process.env["SQL_USER"],
      password: process.env["SQL_PASSWORD"],
      database: process.env["SQL_DB_NAME"],
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var schemaReadyPromise = null;
function createDb() {
  if (useAppwrite) {
    return createAppwriteDb();
  }
  if (useExternalPostgres) {
    return drizzle(createPool(), { schema: schema_exports });
  }
  if (process.env["VERCEL"]) {
    return createAppwriteDb();
  }
  if (!global._pgliteClient) {
    const require3 = createRequire(import.meta.url);
    const { PGlite } = require3("@electric-sql/pglite");
    global._pgliteClient = new PGlite();
  }
  const require2 = createRequire(import.meta.url);
  const { drizzle: drizzlePglite } = require2("drizzle-orm/pglite");
  return drizzlePglite(global._pgliteClient, { schema: schema_exports });
}
var db = createDb();
async function ensureDbReady() {
  if (useAppwrite) {
    return ensureAppwriteReady();
  }
  if (process.env["VERCEL"] && !useExternalPostgres) {
    throw new Error(
      "Missing APPWRITE_PROJECT_ID or APPWRITE_API_KEY in Vercel Environment Variables."
    );
  }
  if (useExternalPostgres) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const { createRequire: createRequire2 } = await import("node:module");
      const require2 = createRequire2(import.meta.url);
      const { pushSchema } = require2("drizzle-kit/api");
      const { apply } = await pushSchema(schema_exports, db);
      await apply();
    })();
  }
  return schemaReadyPromise;
}

// src/db/seed.ts
import crypto from "node:crypto";
import { count, eq } from "drizzle-orm";

// src/data/assets.ts
var ASSETS = {
  logo: "/assets/aistudio/image_4__76b54454.webp",
  heroShowcase: "/src/assets/images/hero_chillrox_showcase_1797008582155.jpg",
  adminLionBanner: "/src/assets/images/banner_admin_lion_1797008582851.jpg",
  gamingPromo: "/src/assets/images/banner_gaming_promo_1797008585664.jpg",
  fashionPromo: "/src/assets/images/banner_fashion_promo_1797008583261.jpg",
  headphonesStudio: "/src/assets/images/prod_audio_headphones_1797008583297.jpg",
  smartphoneStudio: "/src/assets/images/prod_flagship_phone_1797008584246.jpg"
};

// src/db/seedData.ts
var SEED_CATEGORIES = [
  {
    slug: "electronics",
    nameEn: "Electronics",
    nameAr: "\u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0627\u062A",
    parentId: null,
    imageUrl: "svg:laptop",
    sortOrder: 1,
    isActive: true
  },
  {
    slug: "fashion",
    nameEn: "Fashion",
    nameAr: "\u0627\u0644\u0623\u0632\u064A\u0627\u0621",
    parentId: null,
    imageUrl: "svg:sneaker",
    sortOrder: 2,
    isActive: true
  },
  {
    slug: "home-living",
    nameEn: "Home & Living",
    nameAr: "\u0627\u0644\u0645\u0646\u0632\u0644 \u0648\u0627\u0644\u0645\u0639\u064A\u0634\u0629",
    parentId: null,
    imageUrl: "svg:chair",
    sortOrder: 3,
    isActive: true
  },
  {
    slug: "beauty-health",
    nameEn: "Beauty & Health",
    nameAr: "\u0627\u0644\u062C\u0645\u0627\u0644 \u0648\u0627\u0644\u0639\u0646\u0627\u064A\u0629",
    parentId: null,
    imageUrl: "svg:perfume",
    sortOrder: 4,
    isActive: true
  },
  {
    slug: "sports",
    nameEn: "Sports",
    nameAr: "\u0627\u0644\u0631\u064A\u0627\u0636\u0629",
    parentId: null,
    imageUrl: "svg:ball",
    sortOrder: 5,
    isActive: true
  },
  {
    slug: "accessories",
    nameEn: "Accessories",
    nameAr: "\u0627\u0644\u0625\u0643\u0633\u0633\u0648\u0627\u0631\u0627\u062A",
    parentId: null,
    imageUrl: "svg:watch",
    sortOrder: 6,
    isActive: true
  },
  {
    slug: "gaming",
    nameEn: "Toys & Games",
    nameAr: "\u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0648\u0627\u0644\u062A\u0631\u0641\u064A\u0647",
    parentId: null,
    imageUrl: "svg:controller",
    sortOrder: 7,
    isActive: true
  },
  {
    slug: "audio",
    nameEn: "More",
    nameAr: "\u0627\u0644\u0645\u0632\u064A\u062F",
    parentId: null,
    imageUrl: ASSETS.headphonesStudio,
    sortOrder: 8,
    isActive: true
  }
];
var SEED_PRODUCTS = [
  {
    sku: "CHL-PS5-001",
    barcode: "711719572947",
    slug: "playstation-5-slim-digital",
    nameEn: "PlayStation 5 Slim Digital Edition",
    nameAr: "\u0628\u0644\u0627\u064A\u0633\u062A\u064A\u0634\u0646 5 \u0633\u0644\u064A\u0645 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0631\u0642\u0645\u064A\u0629",
    descriptionEn: "Ultra-high speed SSD, integrated I/O, ray tracing, and 4K-TV gaming at up to 120fps in a sleek slim chassis.",
    descriptionAr: "\u0648\u062D\u062F\u0629 \u062A\u062E\u0632\u064A\u0646 SSD \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0633\u0631\u0639\u0629\u060C \u062A\u062A\u0628\u0639 \u0627\u0644\u0623\u0634\u0639\u0629\u060C \u0648\u062F\u0642\u0629 4K \u0628\u0645\u0639\u062F\u0644 \u064A\u0635\u0644 \u0625\u0644\u0649 120 \u0625\u0637\u0627\u0631\u0627\u064B \u0641\u064A \u0627\u0644\u062B\u0627\u0646\u064A\u0629 \u0628\u062A\u0635\u0645\u064A\u0645 \u0646\u062D\u064A\u0641 \u0648\u0623\u0646\u064A\u0642.",
    brand: "Sony",
    categorySlug: "gaming",
    price: 399.99,
    originalPrice: 529.99,
    discountPercent: 25,
    stock: 0,
    status: "active",
    condition: "new",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    rating: 4.8,
    reviewCount: 12500,
    soldCount: 18400,
    imageUrl: "svg:ps5",
    galleryUrls: ["svg:ps5", "svg:controller"],
    colors: ["#FFFFFF", "#101010"],
    sizes: ["1TB Digital", "1TB Disc"],
    specs: [
      { labelEn: "Storage", labelAr: "\u0627\u0644\u062A\u062E\u0632\u064A\u0646", value: "1TB Custom NVMe SSD" },
      { labelEn: "Output", labelAr: "\u0627\u0644\u062F\u0642\u0629", value: "4K / 120Hz HDR" },
      { labelEn: "Audio", labelAr: "\u0627\u0644\u0635\u0648\u062A", value: "Tempest 3D AudioTech" }
    ]
  },
  {
    sku: "CHL-APP-002",
    barcode: "194253397168",
    slug: "apple-airpods-pro-2",
    nameEn: "Apple AirPods Pro (2nd Generation)",
    nameAr: "\u0633\u0645\u0627\u0639\u0627\u062A \u0623\u0628\u0644 \u0625\u064A\u0631\u0628\u0648\u062F\u0632 \u0628\u0631\u0648 (\u0627\u0644\u062C\u064A\u0644 \u0627\u0644\u062B\u0627\u0646\u064A)",
    descriptionEn: "Next-level Active Noise Cancellation powered by the H2 chip, Adaptive Transparency, and MagSafe USB-C charging case.",
    descriptionAr: "\u0639\u0632\u0644 \u0636\u0648\u0636\u0627\u0621 \u0646\u0634\u0637 \u0641\u0627\u0626\u0642 \u0628\u0642\u0648\u0629 \u0634\u0631\u064A\u062D\u0629 H2 \u0645\u0639 \u0648\u0636\u0639 \u0627\u0644\u0634\u0641\u0627\u0641\u064A\u0629 \u0627\u0644\u062A\u0643\u064A\u0641\u064A \u0648\u0639\u0644\u0628\u0629 \u0634\u062D\u0646 MagSafe USB-C.",
    brand: "Apple",
    categorySlug: "electronics",
    price: 249.99,
    originalPrice: 349.99,
    discountPercent: 30,
    stock: 48,
    status: "active",
    condition: "new",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    rating: 4.9,
    reviewCount: 8200,
    soldCount: 14700,
    imageUrl: "svg:airpods",
    galleryUrls: ["svg:airpods", ASSETS.headphonesStudio],
    colors: ["#FFFFFF"],
    sizes: ["USB-C MagSafe"],
    specs: [
      { labelEn: "Chip", labelAr: "\u0627\u0644\u0634\u0631\u064A\u062D\u0629", value: "Apple H2" },
      { labelEn: "Battery", labelAr: "\u0627\u0644\u0628\u0637\u0627\u0631\u064A\u0629", value: "Up to 30 hrs total" },
      { labelEn: "Protection", labelAr: "\u0627\u0644\u062D\u0645\u0627\u064A\u0629", value: "IP54 Sweat & Water" }
    ]
  },
  {
    sku: "CHL-IP16-003",
    barcode: "195949722104",
    slug: "iphone-16-pro-max-256",
    nameEn: "iPhone 16 Pro Max 256GB",
    nameAr: "\u0622\u064A\u0641\u0648\u0646 16 \u0628\u0631\u0648 \u0645\u0627\u0643\u0633 256 \u062C\u064A\u062C\u0627\u0628\u0627\u064A\u062A",
    descriptionEn: "Aerospace-grade titanium design in Desert Gold, A18 Pro silicon, 4K 120fps Dolby Vision capture, and all-day battery life.",
    descriptionAr: "\u062A\u0635\u0645\u064A\u0645 \u0645\u0646 \u0627\u0644\u062A\u064A\u062A\u0627\u0646\u064A\u0648\u0645 \u0627\u0644\u0641\u0627\u062E\u0631 \u0628\u0644\u0648\u0646 \u0630\u0647\u0628\u064A \u0635\u062D\u0631\u0627\u0648\u064A\u060C \u0645\u0639\u0627\u0644\u062C A18 Pro\u060C \u0648\u062A\u0635\u0648\u064A\u0631 \u0633\u064A\u0646\u0645\u0627\u0626\u064A \u0628\u062F\u0642\u0629 4K.",
    brand: "Apple",
    categorySlug: "electronics",
    price: 1099.99,
    originalPrice: 1399.99,
    discountPercent: 20,
    stock: 22,
    status: "active",
    condition: "new",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    rating: 4.7,
    reviewCount: 6100,
    soldCount: 14100,
    imageUrl: ASSETS.smartphoneStudio,
    galleryUrls: [ASSETS.smartphoneStudio],
    colors: ["#C69A45", "#101010", "#E5E7EB"],
    sizes: ["256GB", "512GB", "1TB"],
    specs: [
      { labelEn: "Display", labelAr: "\u0627\u0644\u0634\u0627\u0634\u0629", value: '6.9" Super Retina XDR' },
      { labelEn: "Processor", labelAr: "\u0627\u0644\u0645\u0639\u0627\u0644\u062C", value: "A18 Pro 3nm" },
      { labelEn: "Camera", labelAr: "\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627", value: "48MP Fusion + 5x Tele" }
    ]
  },
  {
    sku: "CHL-SAMTV-004",
    barcode: "887276831244",
    slug: "samsung-neo-qled-4k-65",
    nameEn: 'Samsung Neo QLED 4K Smart TV 65"',
    nameAr: "\u062A\u0644\u0641\u0632\u064A\u0648\u0646 \u0633\u0627\u0645\u0633\u0648\u0646\u062C \u0646\u064A\u0648 QLED \u0630\u0643\u064A 4K \u0645\u0642\u0627\u0633 65 \u0628\u0648\u0635\u0629",
    descriptionEn: "Quantum Matrix Mini-LED precision, Neural Quantum Processor 4K, Dolby Atmos sound, and ultra-slim Infinity design.",
    descriptionAr: "\u062F\u0642\u0629 \u0625\u0636\u0627\u0621\u0629 Mini-LED \u0645\u0639 \u0645\u0639\u0627\u0644\u062C \u0643\u0648\u0627\u0646\u062A\u0648\u0645 4K \u0648\u0635\u0648\u062A \u062F\u0648\u0644\u0628\u064A \u0623\u062A\u0645\u0648\u0633 \u0648\u062A\u0635\u0645\u064A\u0645 \u0646\u062D\u064A\u0641 \u0628\u0644\u0627 \u062D\u0648\u0627\u0641.",
    brand: "Samsung",
    categorySlug: "electronics",
    price: 799.99,
    originalPrice: 1299.99,
    discountPercent: 40,
    stock: 19,
    status: "active",
    condition: "new",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    rating: 4.8,
    reviewCount: 4700,
    soldCount: 12900,
    imageUrl: "svg:tv",
    galleryUrls: ["svg:tv"],
    colors: ["#101010"],
    sizes: ['55"', '65"', '75"'],
    specs: [
      { labelEn: "Panel", labelAr: "\u0627\u0644\u0634\u0627\u0634\u0629", value: "Quantum Mini-LED 120Hz" },
      { labelEn: "Audio", labelAr: "\u0627\u0644\u0635\u0648\u062A", value: "60W Object Tracking Sound" },
      { labelEn: "HDR", labelAr: "\u0627\u0644\u0645\u062F\u0649 \u0627\u0644\u062F\u064A\u0646\u0627\u0645\u064A\u0643\u064A", value: "Quantum HDR 32x" }
    ]
  },
  {
    sku: "CHL-NIKE-005",
    barcode: "196969112841",
    slug: "nike-air-max-270-gold",
    nameEn: "Nike Air Max 270 Men's Shoes",
    nameAr: "\u062D\u0630\u0627\u0621 \u0646\u0627\u064A\u0643\u064A \u0625\u064A\u0631 \u0645\u0627\u0643\u0633 270 \u0644\u0644\u0631\u062C\u0627\u0644",
    descriptionEn: "Signature 270-degree metallic gold Max Air heel cushioning paired with breathable engineered mesh in obsidian black.",
    descriptionAr: "\u0648\u0633\u0627\u062F\u0629 \u0647\u0648\u0627\u0626\u064A\u0629 \u0628\u0632\u0627\u0648\u064A\u0629 270 \u062F\u0631\u062C\u0629 \u0628\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0630\u0647\u0628\u064A \u0627\u0644\u0645\u0639\u062F\u0646\u064A \u0645\u0639 \u0646\u0633\u064A\u062C \u0634\u0628\u0643\u064A \u0645\u0633\u0627\u0645\u064A \u0628\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0623\u0633\u0648\u062F.",
    brand: "Nike",
    categorySlug: "fashion",
    price: 129.99,
    originalPrice: 199.99,
    discountPercent: 35,
    stock: 20,
    status: "active",
    condition: "new",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    rating: 4.7,
    reviewCount: 3100,
    soldCount: 11500,
    imageUrl: "svg:sneaker",
    galleryUrls: ["svg:sneaker"],
    colors: ["#101010", "#C69A45", "#FFFFFF"],
    sizes: ["41", "42", "43", "44", "45"],
    specs: [
      { labelEn: "Cushioning", labelAr: "\u0627\u0644\u0648\u0633\u0627\u062F\u0629", value: "270\xB0 Max Air Unit" },
      { labelEn: "Upper", labelAr: "\u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0639\u0644\u0648\u064A", value: "Engineered Knit Mesh" }
    ]
  },
  {
    sku: "CHL-JBL-006",
    barcode: "050036397117",
    slug: "jbl-tune-770nc-luxury",
    nameEn: "JBL Tune 770NC Wireless Headphones",
    nameAr: "\u0633\u0645\u0627\u0639\u0627\u062A JBL \u062A\u064A\u0648\u0646 770NC \u0627\u0644\u0644\u0627\u0633\u0644\u0643\u064A\u0629",
    descriptionEn: "Adaptive Noise Cancelling over-ear headphones in obsidian & brushed gold finish with 70-hour battery endurance.",
    descriptionAr: "\u0633\u0645\u0627\u0639\u0627\u062A \u0631\u0623\u0633 \u0644\u0627\u0633\u0644\u0643\u064A\u0629 \u0628\u0639\u0632\u0644 \u0636\u0648\u0636\u0627\u0621 \u062A\u0643\u064A\u0641\u064A \u0648\u062A\u0634\u0637\u064A\u0628 \u0623\u0633\u0648\u062F \u0648\u0630\u0647\u0628\u064A \u0641\u0627\u062E\u0631 \u0645\u0639 \u0628\u0637\u0627\u0631\u064A\u0629 \u062A\u062F\u0648\u0645 70 \u0633\u0627\u0639\u0629.",
    brand: "Sony",
    categorySlug: "electronics",
    price: 89.99,
    originalPrice: 124.99,
    discountPercent: 28,
    stock: 54,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.8,
    reviewCount: 2800,
    soldCount: 6400,
    imageUrl: ASSETS.headphonesStudio,
    galleryUrls: [ASSETS.headphonesStudio],
    colors: ["#101010", "#C69A45"],
    sizes: ["Standard"],
    specs: [
      { labelEn: "Battery", labelAr: "\u0627\u0644\u0628\u0637\u0627\u0631\u064A\u0629", value: "Up to 70 Hours" },
      { labelEn: "Bluetooth", labelAr: "\u0627\u0644\u0628\u0644\u0648\u062A\u0648\u062B", value: "5.3 Multi-Point" }
    ]
  },
  {
    sku: "CHL-DELL-007",
    barcode: "884116419280",
    slug: "dell-xps-13-plus-laptop",
    nameEn: "Dell XPS 13 Plus Laptop",
    nameAr: "\u0644\u0627\u0628\u062A\u0648\u0628 \u062F\u064A\u0644 XPS 13 \u0628\u0644\u0633",
    descriptionEn: "CNC-machined aluminum ultrabook with 3.5K OLED touch display, Core Ultra 7 processor, and seamless glass haptic palm rest.",
    descriptionAr: "\u062D\u0627\u0633\u0648\u0628 \u0645\u062D\u0645\u0648\u0644 \u0641\u0627\u0626\u0642 \u0627\u0644\u0646\u062D\u0627\u0641\u0629 \u0645\u0646 \u0627\u0644\u0623\u0644\u0645\u0646\u064A\u0648\u0645 \u0645\u0639 \u0634\u0627\u0634\u0629 OLED \u0628\u062F\u0642\u0629 3.5K \u0648\u0645\u0639\u0627\u0644\u062C Core Ultra 7.",
    brand: "Dell",
    categorySlug: "electronics",
    price: 1199.99,
    originalPrice: 1549.99,
    discountPercent: 22,
    stock: 16,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.8,
    reviewCount: 1900,
    soldCount: 4100,
    imageUrl: "svg:laptop",
    galleryUrls: ["svg:laptop"],
    colors: ["#343434", "#B8B8B8"],
    sizes: ["16GB / 512GB", "32GB / 1TB"],
    specs: [
      { labelEn: "Display", labelAr: "\u0627\u0644\u0634\u0627\u0634\u0629", value: '13.4" 3.5K OLED Touch' },
      { labelEn: "Memory", labelAr: "\u0627\u0644\u0630\u0627\u0643\u0631\u0629", value: "16GB LPDDR5X" }
    ]
  },
  {
    sku: "CHL-DS-008",
    barcode: "711719541110",
    slug: "dualsense-wireless-controller",
    nameEn: "DualSense Wireless Controller",
    nameAr: "\u0630\u0631\u0627\u0639 \u062A\u062D\u0643\u0645 DualSense \u0627\u0644\u0644\u0627\u0633\u0644\u0643\u064A\u0629",
    descriptionEn: "Immersive haptic feedback, dynamic adaptive triggers, and built-in microphone array for next-generation play.",
    descriptionAr: "\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0644\u0645\u0633\u064A\u0629 \u063A\u0627\u0645\u0631\u0629\u060C \u0623\u0632\u0631\u0627\u0631 \u062A\u0643\u064A\u0641\u064A\u0629 \u062F\u064A\u0646\u0627\u0645\u064A\u0643\u064A\u0629\u060C \u0648\u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646 \u0645\u062F\u0645\u062C \u0644\u062A\u062C\u0631\u0628\u0629 \u0644\u0639\u0628 \u0627\u0644\u062C\u064A\u0644 \u0627\u0644\u062C\u062F\u064A\u062F.",
    brand: "Sony",
    categorySlug: "gaming",
    price: 69.99,
    originalPrice: 104.99,
    discountPercent: 33,
    stock: 15,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    rating: 4.9,
    reviewCount: 7400,
    soldCount: 9800,
    imageUrl: "svg:controller",
    galleryUrls: ["svg:controller"],
    colors: ["#FFFFFF", "#101010", "#2563EB", "#DC2626"],
    sizes: ["Standard"],
    specs: [
      { labelEn: "Connectivity", labelAr: "\u0627\u0644\u0627\u062A\u0635\u0627\u0644", value: "Bluetooth 5.1 / USB-C" },
      { labelEn: "Haptics", labelAr: "\u0627\u0644\u0627\u0647\u062A\u0632\u0627\u0632", value: "Dual Actuators" }
    ]
  },
  {
    sku: "CHL-SONY-009",
    barcode: "027242923294",
    slug: "sony-wh-1000xm5-obsidian",
    nameEn: "Sony WH-1000XM5 Studio Edition",
    nameAr: "\u0633\u0645\u0627\u0639\u0627\u062A \u0633\u0648\u0646\u064A WH-1000XM5 \u0625\u0635\u062F\u0627\u0631 \u0627\u0644\u0627\u0633\u062A\u0648\u062F\u064A\u0648",
    descriptionEn: "Industry-leading 8-microphone noise cancellation with precision acoustic drivers and ultra-plush vegan leather.",
    descriptionAr: "\u0639\u0632\u0644 \u0636\u0648\u0636\u0627\u0621 \u0631\u0627\u0626\u062F \u0628\u062B\u0645\u0627\u0646\u064A\u0629 \u0645\u064A\u0643\u0631\u0648\u0641\u0648\u0646\u0627\u062A \u0648\u0645\u0643\u0628\u0631\u0627\u062A \u0635\u0648\u062A \u062F\u0642\u064A\u0642\u0629 \u0648\u0648\u0633\u0627\u0626\u062F \u062C\u0644\u062F\u064A\u0629 \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0646\u0639\u0648\u0645\u0629.",
    brand: "Sony",
    categorySlug: "electronics",
    price: 349,
    originalPrice: 419,
    discountPercent: 17,
    stock: 12,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 5300,
    soldCount: 8900,
    imageUrl: ASSETS.headphonesStudio,
    galleryUrls: [ASSETS.headphonesStudio],
    colors: ["#101010", "#E5E7EB"],
    sizes: ["Standard"],
    specs: [
      { labelEn: "Drivers", labelAr: "\u0627\u0644\u0645\u0634\u063A\u0644\u0627\u062A", value: "30mm Carbon Fiber" },
      { labelEn: "ANC", labelAr: "\u0639\u0632\u0644 \u0627\u0644\u0636\u0648\u0636\u0627\u0621", value: "Dual Processor V1 + QN1" }
    ]
  },
  {
    sku: "CHL-AW10-010",
    barcode: "195949551109",
    slug: "apple-watch-series-10-gold",
    nameEn: "Apple Watch Series 10 Titanium",
    nameAr: "\u0633\u0627\u0639\u0629 \u0623\u0628\u0644 \u0633\u064A\u0631\u064A\u0632 10 \u062A\u064A\u062A\u0627\u0646\u064A\u0648\u0645",
    descriptionEn: "Our thinnest Watch ever with wide-angle OLED display, sleep apnea alerts, and polished gold titanium finish.",
    descriptionAr: "\u0623\u0646\u062D\u0641 \u0633\u0627\u0639\u0629 \u0623\u0628\u0644 \u0639\u0644\u0649 \u0627\u0644\u0625\u0637\u0644\u0627\u0642 \u0628\u0634\u0627\u0634\u0629 OLED \u0648\u0627\u0633\u0639\u0629 \u0648\u062A\u0634\u0637\u064A\u0628 \u0645\u0646 \u0627\u0644\u062A\u064A\u062A\u0627\u0646\u064A\u0648\u0645 \u0627\u0644\u0630\u0647\u0628\u064A \u0627\u0644\u0645\u0635\u0642\u0648\u0644.",
    brand: "Apple",
    categorySlug: "accessories",
    price: 699,
    originalPrice: 799,
    discountPercent: 13,
    stock: 8,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 2450,
    soldCount: 5120,
    imageUrl: "svg:watch",
    galleryUrls: ["svg:watch"],
    colors: ["#C69A45", "#101010"],
    sizes: ["42mm", "46mm"],
    specs: [
      { labelEn: "Case", labelAr: "\u0627\u0644\u0647\u064A\u0643\u0644", value: "Grade 5 Gold Titanium" },
      { labelEn: "Water", labelAr: "\u0645\u0642\u0627\u0648\u0645\u0629 \u0627\u0644\u0645\u0627\u0621", value: "50m Swimproof" }
    ]
  },
  {
    sku: "CHL-HP-011",
    barcode: "197497302190",
    slug: "hp-spectre-x360-oled",
    nameEn: 'HP Spectre x360 14" 2-in-1',
    nameAr: "\u0644\u0627\u0628\u062A\u0648\u0628 HP \u0633\u0628\u064A\u0643\u062A\u0631 x360 \u0628\u0634\u0627\u0634\u0629 \u0644\u0645\u0633 OLED",
    descriptionEn: "Convertible artisan workstation in Nightfall Black with gem-cut gold edges, 120Hz OLED, and tilt pen.",
    descriptionAr: "\u0645\u062D\u0637\u0629 \u0639\u0645\u0644 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062A\u062D\u0648\u064A\u0644 \u0628\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0623\u0633\u0648\u062F \u0627\u0644\u0644\u064A\u0644\u064A \u0648\u062D\u0648\u0627\u0641 \u0630\u0647\u0628\u064A\u0629 \u0648\u0634\u0627\u0634\u0629 OLED \u0628\u062A\u0631\u062F\u062F 120Hz.",
    brand: "HP",
    categorySlug: "electronics",
    price: 1349,
    originalPrice: 1699,
    discountPercent: 21,
    stock: 27,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.6,
    reviewCount: 1120,
    soldCount: 2400,
    imageUrl: "svg:laptop",
    galleryUrls: ["svg:laptop"],
    colors: ["#101010", "#C69A45"],
    sizes: ["16GB / 1TB", "32GB / 2TB"],
    specs: [
      { labelEn: "Form", labelAr: "\u0627\u0644\u062A\u0635\u0645\u064A\u0645", value: "360\xB0 Convertible Touch" },
      { labelEn: "Camera", labelAr: "\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627", value: "9MP IR Studio Cam" }
    ]
  },
  {
    sku: "CHL-OUD-012",
    barcode: "629110845001",
    slug: "chillrox-royal-oud-elixir",
    nameEn: "CHILLROX Royal Oud Elixir 100ml",
    nameAr: "\u0639\u0637\u0631 \u062A\u0634\u064A\u0644\u0631\u0648\u0643\u0633 \u0631\u0648\u064A\u0627\u0644 \u0639\u0648\u062F \u0625\u0644\u064A\u0643\u0633\u064A\u0631 100 \u0645\u0644",
    descriptionEn: "Artisanal extrait de parfum blending aged Cambodian oud, saffron threads, smoked amber, and bergamot.",
    descriptionAr: "\u0639\u0637\u0631 \u0645\u0631\u0643\u0632 \u0641\u0627\u062E\u0631 \u064A\u0645\u0632\u062C \u0627\u0644\u0639\u0648\u062F \u0627\u0644\u0643\u0645\u0628\u0648\u062F\u064A \u0627\u0644\u0645\u0639\u062A\u0642 \u0645\u0639 \u062E\u064A\u0648\u0637 \u0627\u0644\u0632\u0639\u0641\u0631\u0627\u0646 \u0648\u0627\u0644\u0639\u0646\u0628\u0631 \u0627\u0644\u0645\u062F\u062E\u0646 \u0648\u0627\u0644\u0628\u0631\u063A\u0645\u0648\u062A.",
    brand: "CHILLROX",
    categorySlug: "beauty-health",
    price: 185,
    originalPrice: 230,
    discountPercent: 20,
    stock: 64,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 890,
    soldCount: 3100,
    imageUrl: "svg:perfume",
    galleryUrls: ["svg:perfume"],
    colors: ["#C69A45"],
    sizes: ["50ml", "100ml"],
    specs: [
      { labelEn: "Concentration", labelAr: "\u0627\u0644\u062A\u0631\u0643\u064A\u0632", value: "Extrait de Parfum 32%" },
      { labelEn: "Notes", labelAr: "\u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A", value: "Oud, Saffron, Amber" }
    ]
  },
  {
    sku: "CHL-CHAIR-013",
    barcode: "629110845018",
    slug: "sovereign-velvet-lounge-chair",
    nameEn: "Sovereign Gold Velvet Lounge Chair",
    nameAr: "\u0643\u0631\u0633\u064A \u0644\u0627\u0648\u0646\u062C \u0645\u062E\u0645\u0644\u064A \u0641\u0627\u062E\u0631 \u0628\u0644\u0648\u0646 \u0630\u0647\u0628\u064A",
    descriptionEn: "Sculptural accent armchair upholstered in warm ochre velvet with powder-coated matte black steel legs.",
    descriptionAr: "\u0643\u0631\u0633\u064A \u0627\u0633\u062A\u0631\u062E\u0627\u0621 \u0623\u0646\u064A\u0642 \u0645\u0646\u062C\u062F \u0628\u0627\u0644\u0645\u062E\u0645\u0644 \u0627\u0644\u0630\u0647\u0628\u064A \u0627\u0644\u062F\u0627\u0641\u0626 \u0645\u0639 \u0623\u0631\u062C\u0644 \u0641\u0648\u0644\u0627\u0630\u064A\u0629 \u0633\u0648\u062F\u0627\u0621 \u063A\u064A\u0631 \u0644\u0627\u0645\u0639\u0629.",
    brand: "CHILLROX",
    categorySlug: "home-living",
    price: 449,
    originalPrice: 599,
    discountPercent: 25,
    stock: 14,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    rating: 4.8,
    reviewCount: 410,
    soldCount: 980,
    imageUrl: "svg:chair",
    galleryUrls: ["svg:chair"],
    colors: ["#C69A45", "#101010"],
    sizes: ["Standard"],
    specs: [
      { labelEn: "Frame", labelAr: "\u0627\u0644\u0625\u0637\u0627\u0631", value: "Kiln-Dried Solid Beech" },
      { labelEn: "Fabric", labelAr: "\u0627\u0644\u0642\u0645\u0627\u0634", value: "Performance Velvet" }
    ]
  },
  {
    sku: "CHL-SPORT-014",
    barcode: "629110845025",
    slug: "pro-match-championship-ball",
    nameEn: "Pro Match Championship Football",
    nameAr: "\u0643\u0631\u0629 \u0642\u062F\u0645 \u0627\u062D\u062A\u0631\u0627\u0641\u064A\u0629 \u0644\u0644\u0628\u0637\u0648\u0644\u0627\u062A",
    descriptionEn: "FIFA-grade thermally bonded seamless panels engineered for true flight stability in every weather condition.",
    descriptionAr: "\u0643\u0631\u0629 \u0642\u062F\u0645 \u0627\u062D\u062A\u0631\u0627\u0641\u064A\u0629 \u0628\u0644\u062D\u0627\u0645 \u062D\u0631\u0627\u0631\u064A \u0633\u0644\u0633 \u0644\u062B\u0628\u0627\u062A \u0645\u062B\u0627\u0644\u064A \u0641\u064A \u0627\u0644\u0637\u064A\u0631\u0627\u0646 \u0628\u0645\u062E\u062A\u0644\u0641 \u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u0644\u0645\u0646\u0627\u062E\u064A\u0629.",
    brand: "Nike",
    categorySlug: "sports",
    price: 64,
    originalPrice: 89,
    discountPercent: 28,
    stock: 82,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    rating: 4.7,
    reviewCount: 620,
    soldCount: 2150,
    imageUrl: "svg:ball",
    galleryUrls: ["svg:ball"],
    colors: ["#FFFFFF", "#101010"],
    sizes: ["Size 5"],
    specs: [
      { labelEn: "Construction", labelAr: "\u0627\u0644\u062A\u0635\u0645\u064A\u0645", value: "Thermally Bonded PU" },
      { labelEn: "Certification", labelAr: "\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F", value: "FIFA Quality Pro" }
    ]
  },
  {
    sku: "CHL-SAMPH-015",
    barcode: "887276901122",
    slug: "galaxy-s25-ultra-titanium",
    nameEn: "Samsung Galaxy S25 Ultra 512GB",
    nameAr: "\u0633\u0627\u0645\u0633\u0648\u0646\u062C \u062C\u0627\u0644\u0643\u0633\u064A S25 \u0623\u0644\u062A\u0631\u0627 512 \u062C\u064A\u062C\u0627\u0628\u0627\u064A\u062A",
    descriptionEn: "200MP Quad Telephoto camera system, integrated S-Pen, and anti-reflective Gorilla Armor titanium frame.",
    descriptionAr: "\u0643\u0627\u0645\u064A\u0631\u0627 \u0628\u062F\u0642\u0629 200 \u0645\u064A\u062C\u0627\u0628\u0643\u0633\u0644\u060C \u0642\u0644\u0645 S-Pen \u0645\u062F\u0645\u062C\u060C \u0648\u0625\u0637\u0627\u0631 \u062A\u064A\u062A\u0627\u0646\u064A\u0648\u0645 \u0645\u0636\u0627\u062F \u0644\u0644\u0627\u0646\u0639\u0643\u0627\u0633.",
    brand: "Samsung",
    categorySlug: "electronics",
    price: 1149,
    originalPrice: 1399,
    discountPercent: 18,
    stock: 31,
    status: "active",
    condition: "new",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    rating: 4.8,
    reviewCount: 3420,
    soldCount: 5700,
    imageUrl: ASSETS.smartphoneStudio,
    galleryUrls: [ASSETS.smartphoneStudio],
    colors: ["#C69A45", "#101010", "#2563EB"],
    sizes: ["256GB", "512GB"],
    specs: [
      { labelEn: "Camera", labelAr: "\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627", value: "200MP Wide + 100x Zoom" },
      { labelEn: "Display", labelAr: "\u0627\u0644\u0634\u0627\u0634\u0629", value: '6.8" Dynamic AMOLED 2X' }
    ]
  },
  {
    sku: "CHL-REF-016",
    barcode: "884116991100",
    slug: "apple-macbook-refurb-pro",
    nameEn: 'Apple MacBook Pro 14" (Certified Refurb)',
    nameAr: "\u0623\u0628\u0644 \u0645\u0627\u0643 \u0628\u0648\u0643 \u0628\u0631\u0648 14 \u0628\u0648\u0635\u0629 (\u0645\u062C\u062F\u062F \u0645\u0639\u062A\u0645\u062F)",
    descriptionEn: "Factory-certified Apple M3 Pro workstation with Liquid Retina XDR display and full 2-year CHILLROX guarantee.",
    descriptionAr: "\u0645\u0627\u0643 \u0628\u0648\u0643 \u0628\u0631\u0648 \u0645\u062C\u062F\u062F \u0648\u0645\u0639\u062A\u0645\u062F \u0628\u0645\u0639\u0627\u0644\u062C M3 Pro \u0648\u0634\u0627\u0634\u0629 Liquid Retina XDR \u0645\u0639 \u0636\u0645\u0627\u0646 \u0644\u0645\u062F\u0629 \u0633\u0646\u062A\u064A\u0646.",
    brand: "Apple",
    categorySlug: "electronics",
    price: 1499,
    originalPrice: 1999,
    discountPercent: 25,
    stock: 9,
    status: "active",
    condition: "refurbished",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    rating: 4.9,
    reviewCount: 740,
    soldCount: 1420,
    imageUrl: "svg:laptop",
    galleryUrls: ["svg:laptop"],
    colors: ["#101010", "#B8B8B8"],
    sizes: ["18GB / 512GB"],
    specs: [
      { labelEn: "Chip", labelAr: "\u0627\u0644\u0645\u0639\u0627\u0644\u062C", value: "Apple M3 Pro" },
      { labelEn: "Warranty", labelAr: "\u0627\u0644\u0636\u0645\u0627\u0646", value: "2 Years CHILLROX Certified" }
    ]
  }
];
var SEED_ORDERS = [
  {
    orderNumber: "#CHL-10425",
    userUid: "demo-ahmed",
    customerName: "Ahmed Ali",
    customerEmail: "ahmed@example.com",
    customerPhone: "+971 50 482 1920",
    shippingAddress: {
      fullName: "Ahmed Ali",
      phone: "+971 50 482 1920",
      country: "UAE",
      city: "Dubai",
      street: "Downtown Boulevard Tower 4",
      postalCode: "00000"
    },
    deliveryMethod: "express",
    paymentMethod: "card",
    paymentStatus: "paid",
    fulfillmentStatus: "pending",
    trackingNumber: "CHL-DXB-99410",
    couponCode: "",
    subtotal: 299.99,
    discountAmount: 0,
    shippingAmount: 0,
    total: 299.99,
    items: [
      {
        productId: 2,
        nameEn: "Apple AirPods Pro (2nd Generation)",
        nameAr: "\u0633\u0645\u0627\u0639\u0627\u062A \u0623\u0628\u0644 \u0625\u064A\u0631\u0628\u0648\u062F\u0632 \u0628\u0631\u0648 (\u0627\u0644\u062C\u064A\u0644 \u0627\u0644\u062B\u0627\u0646\u064A)",
        imageUrl: "svg:airpods",
        price: 249.99,
        quantity: 1,
        color: "#FFFFFF"
      }
    ]
  },
  {
    orderNumber: "#CHL-10424",
    userUid: "demo-sara",
    customerName: "Sara Mohamed",
    customerEmail: "sara@example.com",
    customerPhone: "+966 55 812 3309",
    shippingAddress: {
      fullName: "Sara Mohamed",
      phone: "+966 55 812 3309",
      country: "Saudi Arabia",
      city: "Riyadh",
      street: "Olaya Towers District",
      postalCode: "12211"
    },
    deliveryMethod: "express",
    paymentMethod: "apple_pay",
    paymentStatus: "paid",
    fulfillmentStatus: "shipped",
    trackingNumber: "CHL-RUH-88241",
    couponCode: "CHILL10",
    subtotal: 149.99,
    discountAmount: 0,
    shippingAmount: 0,
    total: 149.99,
    items: [
      {
        productId: 5,
        nameEn: "Nike Air Max 270 Men's Shoes",
        nameAr: "\u062D\u0630\u0627\u0621 \u0646\u0627\u064A\u0643\u064A \u0625\u064A\u0631 \u0645\u0627\u0643\u0633 270 \u0644\u0644\u0631\u062C\u0627\u0644",
        imageUrl: "svg:sneaker",
        price: 129.99,
        quantity: 1,
        color: "#101010"
      }
    ]
  },
  {
    orderNumber: "#CHL-10423",
    userUid: "demo-omar",
    customerName: "Omar Hassan",
    customerEmail: "omar@example.com",
    customerPhone: "+20 10 9231 4401",
    shippingAddress: {
      fullName: "Omar Hassan",
      phone: "+20 10 9231 4401",
      country: "Egypt",
      city: "Cairo",
      street: "New Cairo 5th Settlement",
      postalCode: "11835"
    },
    deliveryMethod: "standard",
    paymentMethod: "card",
    paymentStatus: "paid",
    fulfillmentStatus: "delivered",
    trackingNumber: "CHL-CAI-77312",
    couponCode: "",
    subtotal: 599.99,
    discountAmount: 0,
    shippingAmount: 0,
    total: 599.99,
    items: [
      {
        productId: 1,
        nameEn: "PlayStation 5 Slim Digital Edition",
        nameAr: "\u0628\u0644\u0627\u064A\u0633\u062A\u064A\u0634\u0646 5 \u0633\u0644\u064A\u0645 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0631\u0642\u0645\u064A\u0629",
        imageUrl: "svg:ps5",
        price: 399.99,
        quantity: 1,
        color: "#FFFFFF"
      }
    ]
  },
  {
    orderNumber: "#CHL-10422",
    userUid: "demo-fatma",
    customerName: "Fatma Ahmed",
    customerEmail: "fatma@example.com",
    customerPhone: "+966 50 773 1900",
    shippingAddress: {
      fullName: "Fatma Ahmed",
      phone: "+966 50 773 1900",
      country: "Saudi Arabia",
      city: "Jeddah",
      street: "Al Corniche Road 18",
      postalCode: "23412"
    },
    deliveryMethod: "express",
    paymentMethod: "cod",
    paymentStatus: "pending",
    fulfillmentStatus: "processing",
    trackingNumber: "CHL-JED-66120",
    couponCode: "",
    subtotal: 249.99,
    discountAmount: 0,
    shippingAmount: 0,
    total: 249.99,
    items: [
      {
        productId: 2,
        nameEn: "Apple AirPods Pro (2nd Generation)",
        nameAr: "\u0633\u0645\u0627\u0639\u0627\u062A \u0623\u0628\u0644 \u0625\u064A\u0631\u0628\u0648\u062F\u0632 \u0628\u0631\u0648 (\u0627\u0644\u062C\u064A\u0644 \u0627\u0644\u062B\u0627\u0646\u064A)",
        imageUrl: "svg:airpods",
        price: 249.99,
        quantity: 1
      }
    ]
  },
  {
    orderNumber: "#CHL-10421",
    userUid: "demo-khaled",
    customerName: "Khaled Ali",
    customerEmail: "khaled@example.com",
    customerPhone: "+974 55 129 882",
    shippingAddress: {
      fullName: "Khaled Ali",
      phone: "+974 55 129 882",
      country: "Qatar",
      city: "Doha",
      street: "The Pearl Porto Arabia",
      postalCode: "00000"
    },
    deliveryMethod: "express",
    paymentMethod: "card",
    paymentStatus: "paid",
    fulfillmentStatus: "delivered",
    trackingNumber: "CHL-DOH-55190",
    couponCode: "SUMMER25",
    subtotal: 899.99,
    discountAmount: 0,
    shippingAmount: 0,
    total: 899.99,
    items: [
      {
        productId: 4,
        nameEn: 'Samsung Neo QLED 4K Smart TV 65"',
        nameAr: "\u062A\u0644\u0641\u0632\u064A\u0648\u0646 \u0633\u0627\u0645\u0633\u0648\u0646\u062C \u0646\u064A\u0648 QLED \u0630\u0643\u064A 4K \u0645\u0642\u0627\u0633 65 \u0628\u0648\u0635\u0629",
        imageUrl: "svg:tv",
        price: 799.99,
        quantity: 1
      }
    ]
  }
];
var SEED_COUPONS = [
  {
    code: "SUMMER25",
    titleEn: "Summer Luxury Sale 25% Off",
    titleAr: "\u062A\u062E\u0641\u064A\u0636\u0627\u062A \u0627\u0644\u0635\u064A\u0641 \u0627\u0644\u0641\u0627\u062E\u0631\u0629 25%",
    discountType: "percentage",
    discountValue: 25,
    minOrderAmount: 150,
    usageLimit: 1e3,
    usageCount: 184,
    expiresAt: "2026-12-31",
    isActive: true
  },
  {
    code: "CHILL10",
    titleEn: "Welcome 10% Storewide",
    titleAr: "\u062E\u0635\u0645 \u062A\u0631\u062D\u064A\u0628\u064A 10% \u0639\u0644\u0649 \u0627\u0644\u0645\u062A\u062C\u0631",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 50,
    usageLimit: 2500,
    usageCount: 612,
    expiresAt: "2026-12-31",
    isActive: true
  },
  {
    code: "VIPGOLD",
    titleEn: "$50 Off Orders Over $400",
    titleAr: "\u062E\u0635\u0645 50$ \u0644\u0644\u0637\u0644\u0628\u0627\u062A \u0641\u0648\u0642 400$",
    discountType: "fixed",
    discountValue: 50,
    minOrderAmount: 400,
    usageLimit: 300,
    usageCount: 47,
    expiresAt: "2026-12-31",
    isActive: true
  }
];
var SEED_DISCOUNTS = [
  {
    nameEn: "Flagship Electronics Week",
    nameAr: "\u0623\u0633\u0628\u0648\u0639 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0627\u062A \u0627\u0644\u0631\u0627\u0626\u062F\u0629",
    categorySlug: "electronics",
    discountPercent: 20,
    startsAt: "2026-11-01",
    endsAt: "2026-12-31",
    isActive: true
  },
  {
    nameEn: "Gaming Arena Flash Drop",
    nameAr: "\u0639\u0631\u0648\u0636 \u0633\u0627\u062D\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628",
    categorySlug: "gaming",
    discountPercent: 30,
    startsAt: "2026-11-15",
    endsAt: "2026-12-31",
    isActive: true
  }
];
var SEED_SHIPPING_ZONES = [
  {
    nameEn: "GCC Express Air",
    nameAr: "\u0627\u0644\u0634\u062D\u0646 \u0627\u0644\u062C\u0648\u064A \u0627\u0644\u0633\u0631\u064A\u0639 \u0644\u062F\u0648\u0644 \u0627\u0644\u062E\u0644\u064A\u062C",
    countries: "Saudi Arabia, UAE, Qatar, Kuwait, Bahrain, Oman",
    carrier: "DHL Express",
    rate: 15,
    freeOver: 100,
    estimatedDays: "1-3 Days",
    isActive: true
  },
  {
    nameEn: "Middle East & North Africa",
    nameAr: "\u0627\u0644\u0634\u0631\u0642 \u0627\u0644\u0623\u0648\u0633\u0637 \u0648\u0634\u0645\u0627\u0644 \u0623\u0641\u0631\u064A\u0642\u064A\u0627",
    countries: "Egypt, Jordan, Morocco, Lebanon",
    carrier: "Aramex Priority",
    rate: 18,
    freeOver: 120,
    estimatedDays: "2-5 Days",
    isActive: true
  },
  {
    nameEn: "Global International",
    nameAr: "\u0627\u0644\u0634\u062D\u0646 \u0627\u0644\u062F\u0648\u0644\u064A \u0627\u0644\u0639\u0627\u0644\u0645\u064A",
    countries: "USA, UK, EU, Canada",
    carrier: "FedEx International",
    rate: 25,
    freeOver: 150,
    estimatedDays: "3-6 Days",
    isActive: true
  }
];
var SEED_REVIEWS = [
  {
    productId: 1,
    productName: "PlayStation 5 Slim Digital Edition",
    customerName: "Omar Hassan",
    customerEmail: "omar@example.com",
    rating: 5,
    title: "Whisper quiet & lightning fast",
    comment: "Arrived in 48 hours with luxury CHILLROX packaging. Load times are instant.",
    status: "approved",
    isReported: false
  },
  {
    productId: 2,
    productName: "Apple AirPods Pro (2nd Generation)",
    customerName: "Sara Mohamed",
    customerEmail: "sara@example.com",
    rating: 5,
    title: "Incredible noise cancellation",
    comment: "Adaptive transparency works seamlessly during flights. 100% authentic.",
    status: "approved",
    isReported: false
  },
  {
    productId: 3,
    productName: "iPhone 16 Pro Max 256GB",
    customerName: "Khaled Ali",
    customerEmail: "khaled@example.com",
    rating: 5,
    title: "Desert Titanium looks surreal",
    comment: "Battery easily lasts two full days and the 4K120 video quality is unmatched.",
    status: "approved",
    isReported: false
  },
  {
    productId: 6,
    productName: "JBL Tune 770NC Wireless Headphones",
    customerName: "Layla Mansour",
    customerEmail: "layla@example.com",
    rating: 4,
    title: "Great value and comfortable fit",
    comment: "Black and gold trim looks very refined. Battery endurance is impressive.",
    status: "pending",
    isReported: false
  }
];
var SEED_BANNERS = [
  {
    placement: "hero",
    titleEn: "DISCOVER MORE. LIVE BETTER.",
    titleAr: "\u0627\u0643\u062A\u0634\u0641 \u0627\u0644\u0645\u0632\u064A\u062F. \u0639\u0650\u0634 \u0628\u0634\u0643\u0644 \u0623\u0641\u0636\u0644.",
    subtitleEn: "Everything you need. One destination.",
    subtitleAr: "\u0643\u0644 \u0645\u0627 \u062A\u062D\u062A\u0627\u062C\u0647. \u0641\u064A \u0648\u062C\u0647\u0629 \u0648\u0627\u062D\u062F\u0629.",
    badgeEn: "THE ULTIMATE SHOPPING EXPERIENCE",
    badgeAr: "\u062A\u062C\u0631\u0628\u0629 \u0627\u0644\u062A\u0633\u0648\u0642 \u0627\u0644\u0641\u0627\u062E\u0631\u0629 \u0627\u0644\u0645\u062A\u0643\u0627\u0645\u0644\u0629",
    ctaEn: "EXPLORE NOW",
    ctaAr: "\u0627\u0633\u062A\u0643\u0634\u0641 \u0627\u0644\u0622\u0646",
    ctaLink: "/products",
    imageUrl: ASSETS.heroShowcase,
    isActive: true,
    sortOrder: 1
  },
  {
    placement: "promo_left",
    titleEn: "Gaming Collection",
    titleAr: "\u062A\u0634\u0643\u064A\u0644\u0629 \u0627\u0644\u0623\u0644\u0639\u0627\u0628",
    subtitleEn: "UP TO 60% OFF",
    subtitleAr: "\u062E\u0635\u0645 \u062D\u062A\u0649 60%",
    badgeEn: "60% OFF",
    badgeAr: "\u062E\u0635\u0645 60%",
    ctaEn: "Shop Now",
    ctaAr: "\u062A\u0633\u0648\u0642 \u0627\u0644\u0622\u0646",
    ctaLink: "/products?category=gaming",
    imageUrl: ASSETS.gamingPromo,
    isActive: true,
    sortOrder: 2
  },
  {
    placement: "promo_right",
    titleEn: "New Fashion Collection",
    titleAr: "\u062A\u0634\u0643\u064A\u0644\u0629 \u0627\u0644\u0623\u0632\u064A\u0627\u0621 \u0627\u0644\u062C\u062F\u064A\u062F\u0629",
    subtitleEn: "Step into Style",
    subtitleAr: "\u0627\u0646\u0637\u0644\u0642 \u0628\u0623\u0646\u0627\u0642\u0629",
    badgeEn: "NEW SEASON",
    badgeAr: "\u0645\u0648\u0633\u0645 \u062C\u062F\u064A\u062F",
    ctaEn: "Shop Collection",
    ctaAr: "\u062A\u0633\u0648\u0642 \u0627\u0644\u062A\u0634\u0643\u064A\u0644\u0629",
    ctaLink: "/products?category=fashion",
    imageUrl: ASSETS.fashionPromo,
    isActive: true,
    sortOrder: 3
  },
  {
    placement: "category_electronics",
    titleEn: "Premium Electronics",
    titleAr: "\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0627\u062A \u0627\u0644\u0646\u062E\u0628\u0629",
    subtitleEn: "Innovation in your hands",
    subtitleAr: "\u0627\u0644\u0627\u0628\u062A\u0643\u0627\u0631 \u0628\u064A\u0646 \u064A\u062F\u064A\u0643",
    badgeEn: "FLAGSHIP TECH",
    badgeAr: "\u062A\u0642\u0646\u064A\u0627\u062A \u0631\u0627\u0626\u062F\u0629",
    ctaEn: "Browse All",
    ctaAr: "\u062A\u0635\u0641\u062D \u0627\u0644\u0643\u0644",
    ctaLink: "/products?category=electronics",
    imageUrl: ASSETS.adminLionBanner,
    isActive: true,
    sortOrder: 4
  }
];
var SEED_ROLES = [
  {
    roleKey: "super_admin",
    roleNameEn: "Super Admin",
    roleNameAr: "\u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0639\u0627\u0645",
    permissions: {
      products: true,
      orders: true,
      customers: true,
      inventory: true,
      promotions: true,
      analytics: true,
      users: true,
      settings: true,
      vendors: true
    }
  },
  {
    roleKey: "admin",
    roleNameEn: "Admin",
    roleNameAr: "\u0645\u062F\u064A\u0631 \u0627\u0644\u0646\u0638\u0627\u0645",
    permissions: {
      products: true,
      orders: true,
      customers: true,
      inventory: true,
      promotions: true,
      analytics: true,
      users: false,
      settings: true,
      vendors: true
    }
  },
  {
    roleKey: "store_manager",
    roleNameEn: "Store Manager",
    roleNameAr: "\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u062A\u062C\u0631",
    permissions: {
      products: true,
      orders: true,
      customers: true,
      inventory: true,
      promotions: true,
      analytics: true,
      users: false,
      settings: false,
      vendors: false
    }
  },
  {
    roleKey: "product_manager",
    roleNameEn: "Product Manager",
    roleNameAr: "\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A",
    permissions: {
      products: true,
      orders: false,
      customers: false,
      inventory: true,
      promotions: true,
      analytics: false,
      users: false,
      settings: false,
      vendors: false
    }
  },
  {
    roleKey: "order_manager",
    roleNameEn: "Order Manager",
    roleNameAr: "\u0645\u062F\u064A\u0631 \u0627\u0644\u0637\u0644\u0628\u0627\u062A",
    permissions: {
      products: false,
      orders: true,
      customers: true,
      inventory: true,
      promotions: false,
      analytics: false,
      users: false,
      settings: false,
      vendors: false
    }
  },
  {
    roleKey: "support_agent",
    roleNameEn: "Support Agent",
    roleNameAr: "\u0645\u0648\u0638\u0641 \u0627\u0644\u062F\u0639\u0645",
    permissions: {
      products: false,
      orders: true,
      customers: true,
      inventory: false,
      promotions: false,
      analytics: false,
      users: false,
      settings: false,
      vendors: false
    }
  }
];
var SEED_SELLERS = [
  {
    storeName: "Aurora Luxury Audio",
    storeNameAr: "\u0623\u0648\u0631\u0648\u0631\u0627 \u0644\u0644\u0635\u0648\u062A\u064A\u0627\u062A \u0627\u0644\u0641\u0627\u062E\u0631\u0629",
    ownerName: "Tariq Al-Mansoor",
    email: "tariq@aurora-audio.demo",
    phone: "+971 52 904 1122",
    categoryFocus: "electronics",
    commissionRate: 10,
    verificationStatus: "approved",
    walletBalance: 18420.5,
    notes: "Authorized acoustic flagship partner."
  },
  {
    storeName: "Vanguard Atelier Riyadh",
    storeNameAr: "\u0641\u0627\u0646\u063A\u0627\u0631\u062F \u0623\u062A\u064A\u0644\u064A\u0647 \u0627\u0644\u0631\u064A\u0627\u0636",
    ownerName: "Noura Al-Qahtani",
    email: "noura@vanguard-atelier.demo",
    phone: "+966 54 318 7790",
    categoryFocus: "fashion",
    commissionRate: 12,
    verificationStatus: "pending",
    walletBalance: 0,
    notes: "Pending luxury apparel verification review."
  }
];
var SEED_USERS = [
  {
    uid: "demo-admin",
    email: "admin@chillrox.com",
    name: "Admin",
    role: "super_admin",
    avatarUrl: "",
    phone: "01228495250",
    status: "active",
    addresses: []
  },
  {
    uid: "demo-ahmed",
    email: "ahmed@example.com",
    name: "Ahmed Ali",
    role: "customer",
    avatarUrl: "",
    phone: "+971 50 482 1920",
    status: "active",
    addresses: [
      {
        fullName: "Ahmed Ali",
        phone: "+971 50 482 1920",
        country: "UAE",
        city: "Dubai",
        street: "Downtown Boulevard Tower 4",
        postalCode: "00000"
      }
    ]
  },
  {
    uid: "demo-sara",
    email: "sara@example.com",
    name: "Sara Mohamed",
    role: "customer",
    avatarUrl: "",
    phone: "+966 55 812 3309",
    status: "active",
    addresses: []
  },
  {
    uid: "demo-omar",
    email: "omar@example.com",
    name: "Omar Hassan",
    role: "customer",
    avatarUrl: "",
    phone: "+20 10 9231 4401",
    status: "active",
    addresses: []
  },
  {
    uid: "demo-fatma",
    email: "fatma@example.com",
    name: "Fatma Ahmed",
    role: "customer",
    avatarUrl: "",
    phone: "+966 50 773 1900",
    status: "active",
    addresses: []
  },
  {
    uid: "demo-khaled",
    email: "khaled@example.com",
    name: "Khaled Ali",
    role: "customer",
    avatarUrl: "",
    phone: "+974 55 129 882",
    status: "active",
    addresses: []
  }
];

// src/db/seed.ts
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
var seedPromise = null;
async function ensureSeeded() {
  if (seedPromise) {
    return seedPromise;
  }
  seedPromise = (async () => {
    try {
      await ensureDbReady();
      const [clearedSetting] = await db.select().from(storeSettings).where(eq(storeSettings.key, "demo_cleared"));
      if (clearedSetting?.value?.cleared) {
        return;
      }
      const [{ value: prodCount }] = await db.select({ value: count() }).from(products);
      if (Number(prodCount) > 0) {
        return;
      }
      await db.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing();
      await db.insert(sellers).values(SEED_SELLERS).onConflictDoNothing();
      await db.insert(users).values(
        SEED_USERS.map(
          (u) => u.uid === "demo-admin" ? { ...u, passwordHash: hashPassword("01228495250") } : u
        )
      ).onConflictDoNothing();
      const insertedProducts = await db.insert(products).values(SEED_PRODUCTS).onConflictDoNothing().returning();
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
            reason: "Initial Warehouse Intake",
            createdBy: "System"
          }))
        );
      }
      await db.insert(storeSettings).values({
        key: "general",
        value: {
          storeName: "CHILLROX",
          taglineEn: "Your World, Delivered.",
          taglineAr: "\u0639\u0627\u0644\u0645\u0643\u060C \u0628\u064A\u0646 \u064A\u062F\u064A\u0643.",
          supportEmail: "concierge@chillrox.com",
          supportPhone: "+20 10 9231 4401",
          defaultCurrency: "EGP",
          defaultLanguage: "en",
          taxRatePercent: 5,
          freeShippingThreshold: 100,
          enableCod: true,
          enableCardDemo: true,
          seoTitle: "CHILLROX \u2014 Your World, Delivered.",
          seoDescription: "Luxury electronics, gaming, fashion, and lifestyle storefront.",
          notifyOnOrder: true,
          notifyLowStock: true,
          twoFactorAdmin: false
        }
      }).onConflictDoNothing();
    } catch (error) {
      seedPromise = null;
      console.error("Database seed failed:", error);
      throw error;
    }
  })();
  return seedPromise;
}

// src/middleware/auth.ts
async function getAdminAuth() {
  const mod = await Promise.resolve().then(() => (init_firebase_admin(), firebase_admin_exports));
  return mod.adminAuth;
}
var optionalAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (token) {
      try {
        const adminAuth2 = await getAdminAuth();
        req.user = await adminAuth2.verifyIdToken(token);
      } catch {
      }
    }
  }
  next();
};

// server.ts
var SESSION_SECRET = process.env["SESSION_SECRET"] || crypto2.randomBytes(32).toString("hex");
var VALID_STAFF_ROLES = [
  "super_admin",
  "admin",
  "store_manager",
  "product_manager",
  "order_manager",
  "support_agent"
];
function normalizePhone(raw) {
  return raw.replace(/[\s\-().]/g, "").trim();
}
function phoneDigits(raw) {
  return raw.replace(/\D/g, "");
}
function hashPassword2(password) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const derived = crypto2.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derivedBuf = crypto2.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto2.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}
function signStaffToken(payload) {
  const fullPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1e3
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto2.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}
function verifyStaffToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  try {
    const expected = crypto2.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto2.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}
function sanitizeUser(u) {
  const { passwordHash: _removed, ...safe } = u;
  return safe;
}
async function getRolePermMap(roleKey) {
  if (roleKey === "super_admin") {
    return {
      products: true,
      orders: true,
      customers: true,
      inventory: true,
      promotions: true,
      analytics: true,
      users: true,
      settings: true,
      vendors: true
    };
  }
  const [roleRow] = await db.select().from(rolePermissions).where(eq2(rolePermissions.roleKey, roleKey));
  return roleRow?.permissions || {};
}
var requireStaffAuth = async (req, res, next) => {
  await ensureSeeded();
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Staff sign-in required to perform admin actions." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const decoded = verifyStaffToken(token);
  if (!decoded) {
    res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
    return;
  }
  const [dbUser] = await db.select().from(users).where(eq2(users.id, decoded.userId));
  if (!dbUser || dbUser.status !== "active" || dbUser.role === "customer") {
    res.status(403).json({ error: "Access denied: Active staff account required." });
    return;
  }
  req.staffUser = sanitizeUser(dbUser);
  next();
};
var requirePermission = (permKey) => {
  return async (req, res, next) => {
    if (!req.staffUser) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (req.staffUser.role === "super_admin") {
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
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
app.use(express.json({ limit: "10mb" }));
function isSafeImageUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 6e6;
  }
  return false;
}
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "CHILLROX" });
});
app.get("/api/bootstrap", optionalAuth, async (_req, res) => {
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
      allTickets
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
      db.select().from(supportTickets).orderBy(desc(supportTickets.id))
    ]);
    const generalSetting = allSettings.find((s) => s.key === "general")?.value ?? {};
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
      supportTickets: allTickets
    });
  } catch (error) {
    console.error("Bootstrap error:", error);
    const details = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: "Unable to load store data. Please try again.", details });
  }
});
app.post("/api/auth/register", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(6).max(100),
      role: z.enum(VALID_STAFF_ROLES).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please enter a valid name, phone number, and password (min 6 chars)." });
      return;
    }
    const { name, phone, password, role: requestedRole } = parsed.data;
    const norm = normalizePhone(phone);
    const digits = phoneDigits(phone);
    if (digits.length < 7) {
      res.status(400).json({ error: "Please enter a valid phone number." });
      return;
    }
    const allUsers = await db.select().from(users);
    const existing = allUsers.find(
      (u) => normalizePhone(u.phone) === norm || digits.length >= 9 && phoneDigits(u.phone).endsWith(digits.slice(-9))
    );
    if (existing && existing.passwordHash) {
      res.status(409).json({ error: "This phone number is already registered. Please sign in." });
      return;
    }
    const assignedRole = "customer";
    const passwordHash = hashPassword2(password);
    let savedUser;
    if (existing) {
      const [updated] = await db.update(users).set({ name, phone: phone.trim(), passwordHash, role: assignedRole, status: "active" }).where(eq2(users.id, existing.id)).returning();
      savedUser = updated;
    } else {
      const [created] = await db.insert(users).values({
        uid: `customer-${crypto2.randomUUID()}`,
        email: "",
        name,
        phone: phone.trim(),
        passwordHash,
        role: assignedRole,
        status: "active",
        avatarUrl: "",
        addresses: []
      }).returning();
      savedUser = created;
    }
    const permissions = await getRolePermMap(savedUser.role);
    const token = signStaffToken({ uid: savedUser.uid, userId: savedUser.id, role: savedUser.role });
    res.status(201).json({ user: sanitizeUser(savedUser), permissions, token });
  } catch (error) {
    console.error("Staff register error:", error);
    res.status(500).json({ error: "Unable to create account right now." });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(1).max(100)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Phone number and password are required." });
      return;
    }
    const { phone, password } = parsed.data;
    const identifier = phone.trim().toLowerCase();
    const norm = normalizePhone(phone);
    const digits = phoneDigits(phone);
    const allUsers = await db.select().from(users);
    const matched = allUsers.find(
      (u) => Boolean(u.passwordHash) && (u.email.toLowerCase() === identifier || normalizePhone(u.phone) === norm || digits.length >= 9 && phoneDigits(u.phone).endsWith(digits.slice(-9)))
    );
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({ error: "Invalid phone number or password." });
      return;
    }
    if (matched.status !== "active") {
      res.status(403).json({ error: "Account is suspended." });
      return;
    }
    const permissions = await getRolePermMap(matched.role);
    const token = signStaffToken({ uid: matched.uid, userId: matched.id, role: matched.role });
    res.json({ user: sanitizeUser(matched), permissions, token });
  } catch (error) {
    console.error("Staff login error:", error);
    res.status(500).json({ error: "Sign-in failed. Please try again." });
  }
});
app.get("/api/auth/me", requireStaffAuth, async (req, res) => {
  const permissions = await getRolePermMap(req.staffUser.role);
  res.json({ user: req.staffUser, permissions });
});
app.post("/api/auth/sync", optionalAuth, async (req, res) => {
  try {
    await ensureSeeded();
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const uid = req.user.uid;
    const email = req.user.email ?? "";
    const name = req.user.name || email.split("@")[0] || "CHILLROX Member";
    const avatarUrl = req.user.picture || "";
    const role = email.toLowerCase() === "alawamyyaseen2@gmail.com" ? "super_admin" : "customer";
    const result = await db.insert(users).values({ uid, email, name, avatarUrl, role }).onConflictDoUpdate({
      target: users.uid,
      set: { email, name, avatarUrl }
    }).returning();
    res.json({ user: sanitizeUser(result[0]) });
  } catch (error) {
    console.error("Auth sync error:", error);
    res.status(500).json({ error: "Failed to synchronize account" });
  }
});
app.post("/api/coupons/validate", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      code: z.string().min(1).max(40),
      subtotal: z.number().nonnegative()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid coupon request" });
      return;
    }
    const normalized = parsed.data.code.trim().toUpperCase();
    const [found] = await db.select().from(coupons).where(eq2(coupons.code, normalized));
    if (!found || !found.isActive) {
      res.status(404).json({ error: "Coupon code is invalid or inactive" });
      return;
    }
    if (found.usageCount >= found.usageLimit) {
      res.status(400).json({ error: "Coupon usage limit reached" });
      return;
    }
    if (parsed.data.subtotal < found.minOrderAmount) {
      res.status(400).json({
        error: `Minimum order of $${found.minOrderAmount} required for ${found.code}`
      });
      return;
    }
    const discountAmount = found.discountType === "percentage" ? Number((parsed.data.subtotal * found.discountValue / 100).toFixed(2)) : Math.min(parsed.data.subtotal, found.discountValue);
    res.json({ coupon: found, discountAmount });
  } catch (error) {
    console.error("Coupon validation error:", error);
    res.status(500).json({ error: "Failed to validate coupon" });
  }
});
app.get("/api/orders/track", async (req, res) => {
  try {
    await ensureSeeded();
    const raw = String(req.query.q || "").trim();
    if (!raw) {
      res.status(400).json({ error: "Please enter an Order ID or phone number." });
      return;
    }
    const qLower = raw.toLowerCase().replace(/^#/, "");
    const qDigits = phoneDigits(raw);
    const allOrders = await db.select().from(orders).orderBy(desc(orders.id));
    const matched = allOrders.filter((o) => {
      const orderNum = o.orderNumber.toLowerCase().replace(/^#/, "");
      const trackNum = (o.trackingNumber || "").toLowerCase();
      if (orderNum === qLower || orderNum.endsWith(qLower) || trackNum === qLower) {
        return true;
      }
      if (qDigits.length >= 7) {
        const custDigits = phoneDigits(o.customerPhone);
        const shipDigits = phoneDigits(o.shippingAddress?.phone || "");
        if (custDigits && (custDigits === qDigits || custDigits.endsWith(qDigits.slice(-8))) || shipDigits && (shipDigits === qDigits || shipDigits.endsWith(qDigits.slice(-8)))) {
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
        shippingCity: o.shippingAddress?.city || "",
        shippingCountry: o.shippingAddress?.country || "",
        createdAt: o.createdAt
      }))
    });
  } catch (error) {
    console.error("Track order error:", error);
    res.status(500).json({ error: "Unable to look up order status." });
  }
});
app.post("/api/orders", optionalAuth, async (req, res) => {
  try {
    await ensureSeeded();
    const orderSchema = z.object({
      customerName: z.string().trim().min(2).max(120),
      customerEmail: z.string().trim().optional().default(""),
      customerPhone: z.string().trim().min(5).max(40),
      shippingAddress: z.object({
        fullName: z.string().trim().min(2),
        phone: z.string().trim().min(5),
        country: z.string().trim().min(2),
        city: z.string().trim().min(2),
        street: z.string().trim().min(3),
        postalCode: z.string().default("00000")
      }),
      deliveryMethod: z.string().min(1),
      paymentMethod: z.string().min(1),
      couponCode: z.string().optional().default(""),
      items: z.array(
        z.object({
          productId: z.number().int().positive(),
          nameEn: z.string(),
          nameAr: z.string(),
          imageUrl: z.string(),
          price: z.number().positive(),
          quantity: z.number().int().positive(),
          color: z.string().optional(),
          size: z.string().optional()
        })
      ).min(1)
    });
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please complete your name, phone number, and shipping address." });
      return;
    }
    const data = parsed.data;
    const subtotal = Number(
      data.items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
    );
    let discountAmount = 0;
    let appliedCoupon = "";
    if (data.couponCode.trim()) {
      const code = data.couponCode.trim().toUpperCase();
      const [c] = await db.select().from(coupons).where(eq2(coupons.code, code));
      if (c && c.isActive && subtotal >= c.minOrderAmount) {
        discountAmount = c.discountType === "percentage" ? Number((subtotal * c.discountValue / 100).toFixed(2)) : Math.min(subtotal, c.discountValue);
        appliedCoupon = c.code;
        await db.update(coupons).set({ usageCount: c.usageCount + 1 }).where(eq2(coupons.id, c.id));
      }
    }
    const shippingAmount = subtotal >= 100 ? 0 : data.deliveryMethod === "express" ? 18 : 10;
    const total = Number(Math.max(0, subtotal - discountAmount + shippingAmount).toFixed(2));
    const randomNum = 10426 + Math.floor(Math.random() * 8900);
    const orderNumber = `#CHL-${randomNum}`;
    const [created] = await db.insert(orders).values({
      orderNumber,
      userUid: req.user?.uid ?? "guest",
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      shippingAddress: data.shippingAddress,
      deliveryMethod: data.deliveryMethod,
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentMethod === "cod" || data.paymentMethod === "fawaterk" ? "pending" : "paid",
      fulfillmentStatus: "pending",
      trackingNumber: `CHL-${Math.floor(1e5 + Math.random() * 9e5)}`,
      couponCode: appliedCoupon,
      subtotal,
      discountAmount,
      shippingAmount,
      total,
      items: data.items
    }).returning();
    for (const line of data.items) {
      const [prod] = await db.select().from(products).where(eq2(products.id, line.productId));
      if (prod) {
        const nextStock = Math.max(0, prod.stock - line.quantity);
        await db.update(products).set({ stock: nextStock, soldCount: prod.soldCount + line.quantity }).where(eq2(products.id, prod.id));
        await db.insert(inventoryMovements).values({
          productId: prod.id,
          productName: prod.nameEn,
          sku: prod.sku,
          changeAmount: -line.quantity,
          previousStock: prod.stock,
          newStock: nextStock,
          reason: `Order ${orderNumber}`,
          createdBy: "Checkout"
        });
      }
    }
    res.status(201).json({ order: created });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ error: "Unable to place order right now." });
  }
});
app.post("/api/reviews", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      productId: z.number().int().positive(),
      productName: z.string().min(1),
      customerName: z.string().min(2),
      customerEmail: z.string().email(),
      rating: z.number().int().min(1).max(5),
      title: z.string().min(2).max(120),
      comment: z.string().min(4).max(1e3)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please complete all review fields." });
      return;
    }
    const [created] = await db.insert(reviews).values({ ...parsed.data, status: "approved", isReported: false }).returning();
    res.status(201).json({ review: created });
  } catch (error) {
    console.error("Review create error:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
});
app.post("/api/sellers/apply", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      storeName: z.string().min(2).max(120),
      storeNameAr: z.string().optional().default(""),
      ownerName: z.string().min(2).max(120),
      email: z.string().email(),
      phone: z.string().min(5).max(40),
      categoryFocus: z.string().min(2),
      notes: z.string().optional().default("")
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please fill out all required seller details." });
      return;
    }
    const [created] = await db.insert(sellers).values({
      ...parsed.data,
      commissionRate: 12,
      verificationStatus: "pending",
      walletBalance: 0
    }).returning();
    res.status(201).json({ seller: created });
  } catch (error) {
    console.error("Seller application error:", error);
    res.status(500).json({ error: "Failed to submit seller application" });
  }
});
app.post("/api/support-tickets", async (req, res) => {
  try {
    await ensureSeeded();
    const schema = z.object({
      userEmail: z.string().email(),
      subject: z.string().min(3).max(150),
      message: z.string().min(5).max(2e3)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid ticket submission" });
      return;
    }
    const [created] = await db.insert(supportTickets).values(parsed.data).returning();
    res.status(201).json({ ticket: created });
  } catch (error) {
    console.error("Support ticket error:", error);
    res.status(500).json({ error: "Failed to create ticket" });
  }
});
app.post("/api/admin/products", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    await ensureSeeded();
    const p = req.body;
    const price = Number(p.price) || 0;
    const originalPrice = Number(p.originalPrice) || price;
    const discountPercent = originalPrice > price ? Math.round((originalPrice - price) / originalPrice * 100) : 0;
    const slug = (p.slug || p.nameEn || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(100 + Math.random() * 899);
    const [created] = await db.insert(products).values({
      sku: p.sku || `CHL-${Math.floor(1e4 + Math.random() * 89999)}`,
      barcode: p.barcode || "",
      slug,
      nameEn: p.nameEn,
      nameAr: p.nameAr || p.nameEn,
      descriptionEn: p.descriptionEn || "",
      descriptionAr: p.descriptionAr || "",
      brand: p.brand || "CHILLROX",
      categorySlug: p.categorySlug || "electronics",
      price,
      originalPrice,
      discountPercent,
      stock: Number(p.stock) || 0,
      status: p.status || "active",
      condition: p.condition || "new",
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
      imageUrl: p.imageUrl || "svg:laptop",
      galleryUrls: Array.isArray(p.galleryUrls) ? p.galleryUrls : [p.imageUrl || "svg:laptop"],
      colors: Array.isArray(p.colors) ? p.colors : ["#101010", "#C69A45"],
      sizes: Array.isArray(p.sizes) ? p.sizes : ["Standard"],
      specs: Array.isArray(p.specs) ? p.specs : []
    }).returning();
    res.status(201).json({ product: created });
  } catch (error) {
    console.error("Admin create product error:", error);
    res.status(500).json({ error: "Failed to create product" });
  }
});
app.put("/api/admin/products/:id", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const p = req.body;
    const price = Number(p.price) || 0;
    const originalPrice = Number(p.originalPrice) || price;
    const discountPercent = originalPrice > price ? Math.round((originalPrice - price) / originalPrice * 100) : 0;
    const [updated] = await db.update(products).set({
      sku: p.sku,
      barcode: p.barcode ?? "",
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
      colors: p.colors ?? ["#101010"],
      sizes: p.sizes ?? ["Standard"]
    }).where(eq2(products.id, id)).returning();
    res.json({ product: updated });
  } catch (error) {
    console.error("Admin update product error:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
});
app.delete("/api/admin/products/:id", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(products).where(eq2(products.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error("Admin delete product error:", error);
    res.status(500).json({ error: "Failed to delete product" });
  }
});
app.post("/api/admin/categories", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    const c = req.body;
    const slug = (c.slug || c.nameEn || "category").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const [created] = await db.insert(categories).values({
      slug,
      nameEn: c.nameEn,
      nameAr: c.nameAr || c.nameEn,
      parentId: c.parentId ? Number(c.parentId) : null,
      imageUrl: c.imageUrl || "svg:laptop",
      sortOrder: Number(c.sortOrder) || 10,
      isActive: c.isActive !== false
    }).returning();
    res.status(201).json({ category: created });
  } catch (error) {
    console.error("Category create error:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});
app.put("/api/admin/categories/:id", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const c = req.body;
    const [updated] = await db.update(categories).set({
      nameEn: c.nameEn,
      nameAr: c.nameAr,
      parentId: c.parentId ? Number(c.parentId) : null,
      imageUrl: c.imageUrl,
      sortOrder: Number(c.sortOrder) || 0,
      isActive: Boolean(c.isActive)
    }).where(eq2(categories.id, id)).returning();
    res.json({ category: updated });
  } catch (error) {
    console.error("Category update error:", error);
    res.status(500).json({ error: "Failed to update category" });
  }
});
app.delete("/api/admin/categories/:id", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    await db.delete(categories).where(eq2(categories.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    console.error("Category delete error:", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});
app.put("/api/admin/orders/:id", requireStaffAuth, requirePermission("orders"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { fulfillmentStatus, paymentStatus, trackingNumber } = req.body;
    const [updated] = await db.update(orders).set({
      ...fulfillmentStatus ? { fulfillmentStatus } : {},
      ...paymentStatus ? { paymentStatus } : {},
      ...trackingNumber !== void 0 ? { trackingNumber } : {}
    }).where(eq2(orders.id, id)).returning();
    res.json({ order: updated });
  } catch (error) {
    console.error("Order update error:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
});
app.post("/api/admin/inventory/adjust", requireStaffAuth, requirePermission("inventory"), async (req, res) => {
  try {
    const { productId, changeAmount, reason } = req.body;
    const [prod] = await db.select().from(products).where(eq2(products.id, Number(productId)));
    if (!prod) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const delta = Number(changeAmount) || 0;
    const newStock = Math.max(0, prod.stock + delta);
    const [updated] = await db.update(products).set({ stock: newStock }).where(eq2(products.id, prod.id)).returning();
    const [movement] = await db.insert(inventoryMovements).values({
      productId: prod.id,
      productName: prod.nameEn,
      sku: prod.sku,
      changeAmount: delta,
      previousStock: prod.stock,
      newStock,
      reason: reason || "Manual Adjustment",
      createdBy: "Admin"
    }).returning();
    res.json({ product: updated, movement });
  } catch (error) {
    console.error("Inventory adjust error:", error);
    res.status(500).json({ error: "Failed to adjust inventory" });
  }
});
app.post("/api/admin/coupons", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    const c = req.body;
    const [created] = await db.insert(coupons).values({
      code: String(c.code).trim().toUpperCase(),
      titleEn: c.titleEn,
      titleAr: c.titleAr || c.titleEn,
      discountType: c.discountType || "percentage",
      discountValue: Number(c.discountValue) || 10,
      minOrderAmount: Number(c.minOrderAmount) || 0,
      usageLimit: Number(c.usageLimit) || 500,
      expiresAt: c.expiresAt || "2026-12-31",
      isActive: c.isActive !== false
    }).returning();
    res.status(201).json({ coupon: created });
  } catch (error) {
    console.error("Coupon create error:", error);
    res.status(500).json({ error: "Failed to create coupon" });
  }
});
app.put("/api/admin/coupons/:id", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db.update(coupons).set({ isActive: Boolean(req.body.isActive) }).where(eq2(coupons.id, id)).returning();
    res.json({ coupon: updated });
  } catch (error) {
    console.error("Coupon update error:", error);
    res.status(500).json({ error: "Failed to update coupon" });
  }
});
app.delete("/api/admin/coupons/:id", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    await db.delete(coupons).where(eq2(coupons.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: "Failed to delete coupon" });
  }
});
app.post("/api/admin/discounts", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    const d = req.body;
    const [created] = await db.insert(discounts).values({
      nameEn: d.nameEn,
      nameAr: d.nameAr || d.nameEn,
      categorySlug: d.categorySlug || "all",
      discountPercent: Number(d.discountPercent) || 15,
      startsAt: d.startsAt || "2026-12-01",
      endsAt: d.endsAt || "2026-12-31",
      isActive: d.isActive !== false
    }).returning();
    res.status(201).json({ discount: created });
  } catch {
    res.status(500).json({ error: "Failed to create discount" });
  }
});
app.put("/api/admin/discounts/:id", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    const [updated] = await db.update(discounts).set({ isActive: Boolean(req.body.isActive) }).where(eq2(discounts.id, Number(req.params.id))).returning();
    res.json({ discount: updated });
  } catch {
    res.status(500).json({ error: "Failed to update discount" });
  }
});
app.delete("/api/admin/discounts/:id", requireStaffAuth, requirePermission("promotions"), async (req, res) => {
  try {
    await db.delete(discounts).where(eq2(discounts.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: "Failed to delete discount" });
  }
});
app.post("/api/admin/shipping", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const s = req.body;
    const [created] = await db.insert(shippingZones).values({
      nameEn: s.nameEn,
      nameAr: s.nameAr || s.nameEn,
      countries: s.countries,
      carrier: s.carrier,
      rate: Number(s.rate) || 15,
      freeOver: Number(s.freeOver) || 100,
      estimatedDays: s.estimatedDays || "2-4 Days",
      isActive: true
    }).returning();
    res.status(201).json({ zone: created });
  } catch {
    res.status(500).json({ error: "Failed to create shipping zone" });
  }
});
app.put("/api/admin/shipping/:id", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const [updated] = await db.update(shippingZones).set({
      isActive: Boolean(req.body.isActive),
      ...req.body.rate !== void 0 ? { rate: Number(req.body.rate) } : {}
    }).where(eq2(shippingZones.id, Number(req.params.id))).returning();
    res.json({ zone: updated });
  } catch {
    res.status(500).json({ error: "Failed to update shipping zone" });
  }
});
app.put("/api/admin/reviews/:id", requireStaffAuth, requirePermission("products"), async (req, res) => {
  try {
    const [updated] = await db.update(reviews).set({
      ...req.body.status ? { status: req.body.status } : {},
      ...req.body.isReported !== void 0 ? { isReported: Boolean(req.body.isReported) } : {}
    }).where(eq2(reviews.id, Number(req.params.id))).returning();
    res.json({ review: updated });
  } catch {
    res.status(500).json({ error: "Failed to update review" });
  }
});
app.post("/api/admin/banners", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const schema = z.object({
      placement: z.string().trim().min(1).max(60).default("promo"),
      titleEn: z.string().trim().min(1).max(200),
      titleAr: z.string().trim().max(200).optional().default(""),
      subtitleEn: z.string().trim().max(400).optional().default(""),
      subtitleAr: z.string().trim().max(400).optional().default(""),
      badgeEn: z.string().trim().max(80).optional().default(""),
      badgeAr: z.string().trim().max(80).optional().default(""),
      ctaEn: z.string().trim().max(80).optional().default("Shop Now"),
      ctaAr: z.string().trim().max(80).optional().default("\u062A\u0633\u0648\u0642 \u0627\u0644\u0622\u0646"),
      ctaLink: z.string().trim().max(300).optional().default("/products"),
      imageUrl: z.string().trim().optional().default("/src/assets/images/hero_chillrox_showcase_1797008582155.jpg"),
      isActive: z.boolean().optional().default(true),
      sortOrder: z.number().int().optional().default(10)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please enter valid banner details and title." });
      return;
    }
    const b = parsed.data;
    if (!isSafeImageUrl(b.imageUrl)) {
      res.status(400).json({ error: "Invalid image format. Upload PNG/JPG/WEBP or use a valid image URL." });
      return;
    }
    const [created] = await db.insert(banners).values({
      placement: b.placement,
      titleEn: b.titleEn,
      titleAr: b.titleAr || b.titleEn,
      subtitleEn: b.subtitleEn,
      subtitleAr: b.subtitleAr || b.subtitleEn,
      badgeEn: b.badgeEn,
      badgeAr: b.badgeAr || b.badgeEn,
      ctaEn: b.ctaEn || "Shop Now",
      ctaAr: b.ctaAr || "\u062A\u0633\u0648\u0642 \u0627\u0644\u0622\u0646",
      ctaLink: b.ctaLink || "/products",
      imageUrl: b.imageUrl,
      isActive: b.isActive,
      sortOrder: b.sortOrder
    }).returning();
    res.status(201).json({ banner: created });
  } catch (error) {
    console.error("Banner create error:", error);
    res.status(500).json({ error: "Failed to create banner" });
  }
});
app.put("/api/admin/banners/:id", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body;
    if (b.imageUrl !== void 0 && !isSafeImageUrl(String(b.imageUrl))) {
      res.status(400).json({ error: "Invalid image format. Upload PNG/JPG/WEBP or use a valid URL." });
      return;
    }
    const [updated] = await db.update(banners).set({
      ...b.placement !== void 0 ? { placement: String(b.placement).trim() } : {},
      ...b.titleEn !== void 0 ? { titleEn: String(b.titleEn) } : {},
      ...b.titleAr !== void 0 ? { titleAr: String(b.titleAr) } : {},
      ...b.subtitleEn !== void 0 ? { subtitleEn: String(b.subtitleEn) } : {},
      ...b.subtitleAr !== void 0 ? { subtitleAr: String(b.subtitleAr) } : {},
      ...b.badgeEn !== void 0 ? { badgeEn: String(b.badgeEn) } : {},
      ...b.badgeAr !== void 0 ? { badgeAr: String(b.badgeAr) } : {},
      ...b.ctaEn !== void 0 ? { ctaEn: String(b.ctaEn) } : {},
      ...b.ctaAr !== void 0 ? { ctaAr: String(b.ctaAr) } : {},
      ...b.ctaLink !== void 0 ? { ctaLink: String(b.ctaLink) } : {},
      ...b.imageUrl !== void 0 ? { imageUrl: String(b.imageUrl).trim() } : {},
      ...b.isActive !== void 0 ? { isActive: Boolean(b.isActive) } : {},
      ...b.sortOrder !== void 0 ? { sortOrder: Number(b.sortOrder) } : {}
    }).where(eq2(banners.id, id)).returning();
    if (!updated) {
      res.status(404).json({ error: "Banner not found" });
      return;
    }
    res.json({ banner: updated });
  } catch (error) {
    console.error("Banner update error:", error);
    res.status(500).json({ error: "Failed to update banner" });
  }
});
app.post("/api/admin/banners/reorder", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const schema = z.object({ orderedIds: z.array(z.number().int().positive()).min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid reorder payload" });
      return;
    }
    for (let i = 0; i < parsed.data.orderedIds.length; i++) {
      await db.update(banners).set({ sortOrder: i + 1 }).where(eq2(banners.id, parsed.data.orderedIds[i]));
    }
    const allBanners = await db.select().from(banners).orderBy(banners.sortOrder, banners.id);
    res.json({ banners: allBanners });
  } catch (error) {
    console.error("Banner reorder error:", error);
    res.status(500).json({ error: "Failed to reorder banners" });
  }
});
app.delete("/api/admin/banners/:id", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(banners).where(eq2(banners.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error("Banner delete error:", error);
    res.status(500).json({ error: "Failed to delete banner" });
  }
});
app.put("/api/admin/roles/:id", requireStaffAuth, requirePermission("users"), async (req, res) => {
  try {
    const [updated] = await db.update(rolePermissions).set({ permissions: req.body.permissions, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(rolePermissions.id, Number(req.params.id))).returning();
    res.json({ role: updated });
  } catch {
    res.status(500).json({ error: "Failed to update role permissions" });
  }
});
app.post("/api/admin/staff", requireStaffAuth, requirePermission("users"), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(6).max(100),
      role: z.enum(VALID_STAFF_ROLES).default("admin")
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Valid name, phone, password (min 6), and role are required." });
      return;
    }
    const { name, phone, password, role } = parsed.data;
    const norm = normalizePhone(phone);
    const allUsers = await db.select().from(users);
    if (allUsers.some((u) => normalizePhone(u.phone) === norm && u.passwordHash)) {
      res.status(409).json({ error: "Phone number already exists." });
      return;
    }
    const [created] = await db.insert(users).values({
      uid: `staff-${crypto2.randomUUID()}`,
      email: "",
      name,
      phone,
      passwordHash: hashPassword2(password),
      role,
      status: "active",
      avatarUrl: "",
      addresses: []
    }).returning();
    res.status(201).json({ customer: sanitizeUser(created) });
  } catch (error) {
    console.error("Admin create staff error:", error);
    res.status(500).json({ error: "Failed to add staff user" });
  }
});
app.put("/api/admin/sellers/:id", requireStaffAuth, requirePermission("vendors"), async (req, res) => {
  try {
    const [updated] = await db.update(sellers).set({
      ...req.body.verificationStatus ? { verificationStatus: req.body.verificationStatus } : {},
      ...req.body.commissionRate !== void 0 ? { commissionRate: Number(req.body.commissionRate) } : {}
    }).where(eq2(sellers.id, Number(req.params.id))).returning();
    res.json({ seller: updated });
  } catch {
    res.status(500).json({ error: "Failed to update seller" });
  }
});
app.put("/api/admin/customers/:id", requireStaffAuth, requirePermission("customers"), async (req, res) => {
  try {
    const [updated] = await db.update(users).set({
      ...req.body.status ? { status: req.body.status } : {},
      ...req.body.role ? { role: req.body.role } : {}
    }).where(eq2(users.id, Number(req.params.id))).returning();
    res.json({ customer: updated ? sanitizeUser(updated) : null });
  } catch {
    res.status(500).json({ error: "Failed to update user" });
  }
});
app.put("/api/admin/change-password", requireStaffAuth, async (req, res) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(6).max(100)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "New password must be at least 6 characters." });
      return;
    }
    const { currentPassword, newPassword } = parsed.data;
    const [dbUser] = await db.select().from(users).where(eq2(users.id, req.staffUser.id));
    if (!dbUser || !dbUser.passwordHash || !verifyPassword(currentPassword, dbUser.passwordHash)) {
      res.status(401).json({ error: "Current password is incorrect." });
      return;
    }
    await db.update(users).set({ passwordHash: hashPassword2(newPassword) }).where(eq2(users.id, dbUser.id));
    res.json({ ok: true });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ error: "Failed to change password." });
  }
});
app.put("/api/admin/settings", requireStaffAuth, requirePermission("settings"), async (req, res) => {
  try {
    const [updated] = await db.insert(storeSettings).values({ key: "general", value: req.body }).onConflictDoUpdate({
      target: storeSettings.key,
      set: { value: req.body }
    }).returning();
    res.json({ settings: updated.value });
  } catch {
    res.status(500).json({ error: "Failed to save settings" });
  }
});
app.post("/api/payments/fawaterk/create-invoice", async (req, res) => {
  try {
    const apiKey = process.env["FAWATERK_API_KEY"];
    if (!apiKey) {
      res.status(400).json({ error: "FAWATERK_API_KEY is not configured in .env" });
      return;
    }
    const orderId = Number(req.body?.orderId);
    if (!orderId) {
      res.status(400).json({ error: "Valid orderId is required." });
      return;
    }
    const [order] = await db.select().from(orders).where(eq2(orders.id, orderId));
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }
    const env = process.env["FAWATERK_ENV"] === "production" ? "app" : "staging";
    const baseUrl = process.env["APP_URL"] || `${req.protocol}://${req.get("host")}`;
    const nameParts = (order.customerName || "Customer").trim().split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(" ") || "CHILLROX";
    const addr = order.shippingAddress || {};
    const orderItems = order.items || [];
    const payload = {
      cartTotal: String(Number(order.total).toFixed(2)),
      currency: "EGP",
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: order.customerEmail || "customer@chillrox.com",
        phone: order.customerPhone || "01000000000",
        address: [addr.street, addr.city].filter(Boolean).join(", ") || "Cairo, Egypt"
      },
      redirectionUrls: {
        successUrl: `${baseUrl}/?payment=success&order=${encodeURIComponent(order.orderNumber)}`,
        failUrl: `${baseUrl}/?payment=failed&order=${encodeURIComponent(order.orderNumber)}`,
        pendingUrl: `${baseUrl}/?payment=pending&order=${encodeURIComponent(order.orderNumber)}`
      },
      cartItems: orderItems.map((it) => ({
        name: it.nameEn || "Product",
        price: String(Number(it.price || 0).toFixed(2)),
        quantity: String(it.quantity || 1)
      })),
      payLoad: { orderId: order.id, orderNumber: order.orderNumber }
    };
    const fwRes = await fetch(`https://${env}.fawaterk.com/api/v2/createInvoiceLink`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });
    const fwData = await fwRes.json();
    if (!fwRes.ok || !fwData?.data?.url) {
      res.status(502).json({ error: fwData?.message || "Fawaterk invoice creation failed" });
      return;
    }
    res.json({ url: fwData.data.url, invoiceKey: fwData.data.invoiceKey });
  } catch (error) {
    console.error("Fawaterk create-invoice error:", error);
    res.status(500).json({ error: "Failed to create Fawaterk payment link" });
  }
});
app.post("/api/payments/fawaterk/webhook", async (req, res) => {
  try {
    const body = req.body;
    const parsedPayload = typeof body.payLoad === "string" ? JSON.parse(body.payLoad) : body.payLoad;
    const orderId = Number(parsedPayload?.orderId);
    if (orderId && body.invoice_status === "paid") {
      await db.update(orders).set({ paymentStatus: "paid" }).where(eq2(orders.id, orderId));
    }
    res.json({ received: true });
  } catch (error) {
    console.error("Fawaterk webhook error:", error);
    res.status(500).json({ error: "Webhook processing failed" });
  }
});
app.post("/api/admin/clear-demo-data", requireStaffAuth, requirePermission("settings"), async (_req, res) => {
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
    await db.delete(users).where(eq2(users.role, "customer"));
    await db.insert(storeSettings).values({ key: "demo_cleared", value: { cleared: true, clearedAt: (/* @__PURE__ */ new Date()).toISOString() } }).onConflictDoUpdate({
      target: storeSettings.key,
      set: { value: { cleared: true, clearedAt: (/* @__PURE__ */ new Date()).toISOString() } }
    });
    res.json({ ok: true });
  } catch (error) {
    console.error("Clear demo data error:", error);
    res.status(500).json({ error: "Failed to clear demo data" });
  }
});
async function startServer() {
  const PORT = 3e3;
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CHILLROX server running on http://0.0.0.0:${PORT}`);
  });
}
if (!process.env["VERCEL"]) {
  startServer();
}
var server_default = app;
export {
  app,
  server_default as default
};
