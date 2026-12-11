import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { createAppwriteDb, ensureAppwriteReady } from './appwriteDb.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _pgliteClient: PGlite | undefined;
}

const useAppwrite = Boolean(process.env['APPWRITE_PROJECT_ID'] && process.env['APPWRITE_API_KEY']);
const useExternalPostgres = !useAppwrite && Boolean(process.env['SQL_HOST']);

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

let schemaReadyPromise: Promise<void> | null = null;

function createDb() {
  if (useAppwrite) {
    return createAppwriteDb();
  }
  if (useExternalPostgres) {
    return drizzle(createPool(), { schema });
  }
  if (!global._pgliteClient) {
    global._pgliteClient = new PGlite();
  }
  return drizzlePglite(global._pgliteClient, { schema });
}

export const db = createDb() as ReturnType<typeof drizzle<typeof schema>>;

export async function ensureDbReady(): Promise<void> {
  if (useAppwrite) {
    return ensureAppwriteReady();
  }
  if (useExternalPostgres) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const { createRequire } = await import('node:module');
      const require = createRequire(import.meta.url);
      const { pushSchema } = require('drizzle-kit/api') as typeof import('drizzle-kit/api');
      const { apply } = await pushSchema(schema, db as unknown as Parameters<typeof pushSchema>[1]);
      await apply();
    })();
  }
  return schemaReadyPromise;
}
