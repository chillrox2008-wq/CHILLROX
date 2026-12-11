import { Client, ID, Query, TablesDB } from 'node-appwrite';
import * as schema from './schema.ts';

const TABLE_NAMES = [
  'products',
  'categories',
  'banners',
  'reviews',
  'coupons',
  'discounts',
  'shipping_zones',
  'orders',
  'users',
  'inventory_movements',
  'role_permissions',
  'sellers',
  'store_settings',
  'support_tickets',
] as const;

type Row = Record<string, unknown>;

const UNIQUE_KEYS: Record<string, string[]> = {
  products: ['id', 'slug', 'sku'],
  categories: ['id', 'slug'],
  banners: ['id'],
  reviews: ['id'],
  coupons: ['id', 'code'],
  discounts: ['id'],
  shipping_zones: ['id'],
  orders: ['id', 'orderNumber'],
  users: ['id', 'uid'],
  inventory_movements: ['id'],
  role_permissions: ['id', 'roleKey'],
  sellers: ['id', 'slug'],
  store_settings: ['key'],
  support_tickets: ['id', 'ticketNumber'],
};

// Build SQL column name -> JS property name map for every Drizzle table
const tableColMap = new Map<string, Record<string, string>>();
for (const val of Object.values(schema)) {
  if (val && typeof val === 'object') {
    const tableName = (val as unknown as Record<symbol, string>)[Symbol.for('drizzle:Name')];
    if (tableName) {
      const colMap: Record<string, string> = {};
      for (const [jsKey, colObj] of Object.entries(val)) {
        if (colObj && typeof colObj === 'object' && 'name' in colObj) {
          colMap[(colObj as { name: string }).name] = jsKey;
        }
      }
      tableColMap.set(tableName, colMap);
    }
  }
}

function getTableName(table: unknown): string {
  return (table as Record<symbol, string>)[Symbol.for('drizzle:Name')];
}

function resolveColJsKey(tableName: string, col: unknown): string {
  const sqlName = (col as { name?: string })?.name || '';
  return tableColMap.get(tableName)?.[sqlName] || sqlName;
}

function parseEq(tableName: string, expr: unknown): { key: string; value: unknown } | null {
  const chunks = (expr as { queryChunks?: unknown[] })?.queryChunks;
  if (!Array.isArray(chunks) || chunks.length < 4) return null;
  const col = chunks[1];
  const rawVal = chunks[3];
  const value =
    rawVal && typeof rawVal === 'object' && 'value' in rawVal
      ? (rawVal as { value: unknown }).value
      : rawVal;
  return { key: resolveColJsKey(tableName, col), value };
}

function parseOrderItem(tableName: string, item: unknown): { key: string; desc: boolean } | null {
  if (!item || typeof item !== 'object') return null;
  if ('name' in item) {
    return { key: resolveColJsKey(tableName, item), desc: false };
  }
  const chunks = (item as { queryChunks?: unknown[] }).queryChunks;
  if (Array.isArray(chunks) && chunks.length >= 2) {
    const col = chunks[1];
    const tail = chunks[2] as { value?: string[] } | undefined;
    const isDesc = Boolean(tail?.value?.some((s) => s.toLowerCase().includes('desc')));
    return { key: resolveColJsKey(tableName, col), desc: isDesc };
  }
  return null;
}

function getClient(): { tablesDb: TablesDB; databaseId: string } {
  const endpoint = process.env['APPWRITE_ENDPOINT'] || 'https://fra.cloud.appwrite.io/v1';
  const projectId = process.env['APPWRITE_PROJECT_ID'] || '6b1c4066003ae8bcb6fe';
  const apiKey =
    process.env['APPWRITE_API_KEY'] ||
    'standard_26bbc1f650e950fb8e91684b65c927692065d312a85703c77096b0c9368d750e68255296ba210d0cd893af00886c722ba7134fa6ac1deecced200acb674645267c39c708311baeeefaa87c2016314cb39249de043ddfad283e2c1d37c3b617a01f678aa7659ea7e9f1875ff198de6ea61a6dda4ea3bce7422c37f9d5820ad4de';
  const databaseId = process.env['APPWRITE_DATABASE_ID'] || 'chillrox';

  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  return { tablesDb: new TablesDB(client), databaseId };
}

let readyPromise: Promise<void> | null = null;

async function waitForColumns(tablesDb: TablesDB, databaseId: string, tableId: string) {
  for (let i = 0; i < 30; i++) {
    const tbl = await tablesDb.getTable({ databaseId, tableId });
    const cols = (tbl.columns || []) as unknown as Array<{ key: string; status: string }>;
    const hasRecordId = cols.some((a) => a.key === 'recordId' && a.status === 'available');
    const hasPayload = cols.some((a) => a.key === 'payload' && a.status === 'available');
    if (hasRecordId && hasPayload) return;
    await new Promise((r) => setTimeout(r, 400));
  }
}

export async function ensureAppwriteReady(): Promise<void> {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    const { tablesDb, databaseId } = getClient();
    try {
      await tablesDb.get({ databaseId });
    } catch {
      await tablesDb.create({ databaseId, name: 'CHILLROX' });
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
        await tablesDb.createIntegerColumn({ databaseId, tableId, key: 'recordId', required: false });
        await tablesDb.createStringColumn({
          databaseId,
          tableId,
          key: 'payload',
          size: 1000000,
          required: true,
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

interface StoredDoc {
  docId: string;
  recordId: number | null;
  data: Row;
}

async function listCollection(tableName: string): Promise<StoredDoc[]> {
  await ensureAppwriteReady();
  const { tablesDb, databaseId } = getClient();
  const res = await tablesDb.listRows({
    databaseId,
    tableId: tableName,
    queries: [Query.limit(5000)],
  });
  return res.rows.map((doc) => {
    const raw = doc as unknown as { $id: string; recordId?: number | null; payload: string };
    return {
      docId: raw.$id,
      recordId: raw.recordId ?? null,
      data: JSON.parse(raw.payload) as Row,
    };
  });
}

function applyDefaults(tableName: string, row: Row): Row {
  const copy: Row = { ...row };
  const now = new Date().toISOString();
  if (tableName !== 'store_settings') {
    if (copy.createdAt === undefined && tableColMap.get(tableName)?.['created_at']) {
      copy.createdAt = now;
    }
    if (copy.updatedAt === undefined && tableColMap.get(tableName)?.['updated_at']) {
      copy.updatedAt = now;
    }
  }
  return copy;
}

export function createAppwriteDb() {
  return {
    select(projection?: Record<string, unknown>) {
      const isCount = Boolean(projection && 'value' in projection);
      return {
        from(table: unknown) {
          const tableName = getTableName(table);
          let whereExpr: unknown = null;
          let orderExprs: unknown[] = [];

          const execute = async (): Promise<Row[]> => {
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
              const parsedOrders = orderExprs
                .map((o) => parseOrderItem(tableName, o))
                .filter((x): x is { key: string; desc: boolean } => Boolean(x));

              rows.sort((a, b) => {
                for (const ord of parsedOrders) {
                  const av = a[ord.key];
                  const bv = b[ord.key];
                  if (av === bv) continue;
                  if (av === undefined || av === null) return 1;
                  if (bv === undefined || bv === null) return -1;
                  const cmp = av < bv ? -1 : 1;
                  return ord.desc ? -cmp : cmp;
                }
                return 0;
              });
            }

            return rows;
          };

          const builder = {
            where(expr: unknown) {
              whereExpr = expr;
              return builder;
            },
            orderBy(...exprs: unknown[]) {
              orderExprs = exprs;
              return builder;
            },
            then<TResult1 = Row[], TResult2 = never>(
              onfulfilled?: ((value: Row[]) => TResult1 | PromiseLike<TResult1>) | null,
              onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
            ) {
              return execute().then(onfulfilled, onrejected);
            },
          };

          return builder;
        },
      };
    },

    insert(table: unknown) {
      const tableName = getTableName(table);
      return {
        values(input: Row | Row[]) {
          const items = Array.isArray(input) ? input : [input];
          let conflictMode: 'none' | 'ignore' | 'update' = 'none';
          let conflictTarget: unknown = null;
          let conflictSet: Row | null = null;

          const execute = async (): Promise<Row[]> => {
            await ensureAppwriteReady();
            const { tablesDb, databaseId } = getClient();
            const existingDocs = await listCollection(tableName);

            let maxId = existingDocs.reduce((m, d) => {
              const idVal = Number(d.data.id ?? d.recordId ?? 0);
              return idVal > m ? idVal : m;
            }, 0);

            const results: Row[] = [];
            const uniqueCols = UNIQUE_KEYS[tableName] || ['id'];

            for (const rawItem of items) {
              const item = applyDefaults(tableName, rawItem);

              let matchedDoc: StoredDoc | undefined;
              if (conflictMode === 'update' && conflictTarget) {
                const targetKey = resolveColJsKey(tableName, conflictTarget);
                matchedDoc = existingDocs.find((d) => d.data[targetKey] === item[targetKey]);
              } else if (conflictMode === 'ignore') {
                matchedDoc = existingDocs.find((d) =>
                  uniqueCols.some((k) => item[k] !== undefined && item[k] !== '' && d.data[k] === item[k]),
                );
              }

              if (matchedDoc) {
                if (conflictMode === 'ignore') {
                  continue;
                }
                if (conflictMode === 'update' && conflictSet) {
                  const updated = { ...matchedDoc.data, ...conflictSet };
                  await tablesDb.updateRow({
                    databaseId,
                    tableId: tableName,
                    rowId: matchedDoc.docId,
                    data: { payload: JSON.stringify(updated) },
                  });
                  matchedDoc.data = updated;
                  results.push(updated);
                  continue;
                }
              }

              if (tableName !== 'store_settings' && item.id === undefined) {
                maxId += 1;
                item.id = maxId;
              }

              const recordId = typeof item.id === 'number' ? item.id : null;
              const created = await tablesDb.createRow({
                databaseId,
                tableId: tableName,
                rowId: ID.unique(),
                data: {
                  recordId,
                  payload: JSON.stringify(item),
                },
              });
              existingDocs.push({ docId: created.$id, recordId, data: item });
              results.push(item);
            }

            return results;
          };

          const builder = {
            onConflictDoNothing() {
              conflictMode = 'ignore';
              return builder;
            },
            onConflictDoUpdate(opts: { target: unknown; set: Row }) {
              conflictMode = 'update';
              conflictTarget = opts.target;
              conflictSet = opts.set;
              return builder;
            },
            returning() {
              return execute();
            },
            then<TResult1 = Row[], TResult2 = never>(
              onfulfilled?: ((value: Row[]) => TResult1 | PromiseLike<TResult1>) | null,
              onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
            ) {
              return execute().then(onfulfilled, onrejected);
            },
          };

          return builder;
        },
      };
    },

    update(table: unknown) {
      const tableName = getTableName(table);
      return {
        set(fields: Row) {
          let whereExpr: unknown = null;

          const execute = async (): Promise<Row[]> => {
            await ensureAppwriteReady();
            const { tablesDb, databaseId } = getClient();
            const docs = await listCollection(tableName);
            const cond = whereExpr ? parseEq(tableName, whereExpr) : null;
            const targets = cond ? docs.filter((d) => d.data[cond.key] === cond.value) : docs;

            const updatedRows: Row[] = [];
            for (const doc of targets) {
              const updated = { ...doc.data, ...fields };
              await tablesDb.updateRow({
                databaseId,
                tableId: tableName,
                rowId: doc.docId,
                data: { payload: JSON.stringify(updated) },
              });
              updatedRows.push(updated);
            }
            return updatedRows;
          };

          const builder = {
            where(expr: unknown) {
              whereExpr = expr;
              return builder;
            },
            returning() {
              return execute();
            },
            then<TResult1 = Row[], TResult2 = never>(
              onfulfilled?: ((value: Row[]) => TResult1 | PromiseLike<TResult1>) | null,
              onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
            ) {
              return execute().then(onfulfilled, onrejected);
            },
          };

          return builder;
        },
      };
    },

    delete(table: unknown) {
      const tableName = getTableName(table);
      let whereExpr: unknown = null;

      const execute = async (): Promise<void> => {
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
        where(expr: unknown) {
          whereExpr = expr;
          return builder;
        },
        then<TResult1 = void, TResult2 = never>(
          onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
          onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
        ) {
          return execute().then(onfulfilled, onrejected);
        },
      };

      return builder;
    },
  };
}
