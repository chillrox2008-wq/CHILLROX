import 'dotenv/config';
import { createRequire } from 'node:module';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { PGlite } from '@electric-sql/pglite';
import type { Pool } from 'pg';
import * as schema from './schema.ts';
import { createAppwriteDb, ensureAppwriteReady } from './appwriteDb.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _pgliteClient: PGlite | undefined;
}

const useExternalPostgres = Boolean(process.env['SQL_HOST']);
const useAppwrite =
  !useExternalPostgres &&
  (Boolean(process.env['APPWRITE_PROJECT_ID'] && process.env['APPWRITE_API_KEY']) ||
    Boolean(process.env['VERCEL']));

export const createPool = () => {
  if (!global._postgresPool) {
    const require = createRequire(import.meta.url);
    const { Pool } = require('pg') as typeof import('pg');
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
  if (process.env['VERCEL']) {
    // On Vercel serverless, avoid loading PGlite WASM at module load time;
    // ensureDbReady() will surface a clear JSON error if Appwrite env vars are missing.
    return createAppwriteDb();
  }
  if (!global._pgliteClient) {
    const require = createRequire(import.meta.url);
    const { PGlite } = require('@electric-sql/pglite') as typeof import('@electric-sql/pglite');
    global._pgliteClient = new PGlite();
  }
  const require = createRequire(import.meta.url);
  const { drizzle: drizzlePglite } = require('drizzle-orm/pglite') as typeof import('drizzle-orm/pglite');
  return drizzlePglite(global._pgliteClient, { schema });
}

export const db = createDb() as ReturnType<typeof drizzle<typeof schema>>;

export async function ensureDbReady(): Promise<void> {
  if (useAppwrite) {
    return ensureAppwriteReady();
  }
  if (process.env['VERCEL'] && !useExternalPostgres) {
    throw new Error(
      'Missing APPWRITE_PROJECT_ID or APPWRITE_API_KEY in Vercel Environment Variables.',
    );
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
