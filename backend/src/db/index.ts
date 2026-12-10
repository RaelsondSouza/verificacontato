import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config } from '../config.js';
import { ensureSecrets } from './secrets.js';

export interface Queryable {
  query<T = any>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  exec(sql: string): Promise<void>;
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
  kind: 'postgres' | 'pglite';
}

/** PostgreSQL real (produção: Neon/Supabase/qualquer Postgres). */
function createPgDb(rawConnectionString: string): Db {
  // O pg trata sslmode=require/prefer/verify-ca como verify-full (verifica o certificado) e avisa que isso mudará.
  // Deixamos explícito o comportamento mais seguro, que é o atual.
  const connectionString = rawConnectionString.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full');
  const pool = new pg.Pool({
    connectionString,
    max: config.isVercel ? 3 : 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: /sslmode=disable/.test(connectionString) || /localhost|127\.0\.0\.1/.test(connectionString)
      ? undefined
      : { rejectUnauthorized: true },
  });
  return {
    kind: 'postgres',
    async query(sql, params = []) {
      const res = await pool.query(sql, params as any[]);
      return res.rows;
    },
    async exec(sql) {
      await pool.query(sql);
    },
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn({
          async query(sql, params = []) {
            return (await client.query(sql, params as any[])).rows;
          },
        });
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

/** PGlite: Postgres em WebAssembly, usado em desenvolvimento local e testes automatizados. */
async function createPgliteDb(dataDir?: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const lite = dataDir ? new PGlite(dataDir) : new PGlite();
  await lite.waitReady;
  let chain: Promise<unknown> = Promise.resolve();
  const serialize = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = chain.then(fn, fn);
    chain = next.catch(() => undefined);
    return next;
  };
  return {
    kind: 'pglite',
    async query(sql, params = []) {
      return serialize(async () => (await lite.query(sql, params as any[])).rows as any[]);
    },
    async exec(sql) {
      await serialize(() => lite.exec(sql));
    },
    async transaction(fn) {
      return serialize(() =>
        lite.transaction(async (tx) =>
          fn({ query: async (sql, params = []) => (await tx.query(sql, params as any[])).rows as any[] }),
        ),
      );
    },
    async close() {
      await lite.close();
    },
  };
}

let dbPromise: Promise<Db> | null = null;

export function getDb(): Promise<Db> {
  if (!dbPromise) {
    dbPromise = (async () => {
      let db: Db;
      if (config.databaseUrl) {
        db = createPgDb(config.databaseUrl);
      } else {
        if (config.isProduction) {
          throw new Error('DATABASE_URL não configurada. Em produção é obrigatório usar PostgreSQL.');
        }
        db = await createPgliteDb(process.env.PGLITE_DIR || undefined);
      }
      await migrate(db);
      await ensureSecrets(db);
      return db;
    })().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

/** Permite que os testes usem um banco isolado. */
export async function setDbForTests(): Promise<Db> {
  const db = await createPgliteDb();
  await migrate(db);
  await ensureSecrets(db);
  dbPromise = Promise.resolve(db);
  return db;
}

function migrationsDir(): string {
  const candidates = [
    path.join(process.cwd(), 'database', 'migrations'),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../database/migrations'),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error('Pasta database/migrations não encontrada.');
  return found;
}

export async function migrate(db: Db): Promise<string[]> {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())',
  );
  const dir = migrationsDir();
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const applied: string[] = [];
  for (const file of files) {
    const done = await db.query('SELECT 1 FROM schema_migrations WHERE version = $1', [file]);
    if (done.length) continue;
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    await db.transaction(async (tx) => {
      // Evita que duas instâncias serverless apliquem a mesma migração ao mesmo tempo.
      await tx.query('SELECT pg_advisory_xact_lock(727272)');
      const again = await tx.query('SELECT 1 FROM schema_migrations WHERE version = $1', [file]);
      if (again.length) return;
      for (const statement of splitSql(sql)) await tx.query(statement);
      await tx.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      applied.push(file);
    });
  }
  return applied;
}

/** Divide um arquivo SQL simples em comandos (as migrações não usam funções com $$). */
export function splitSql(sql: string): string[] {
  return sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}
