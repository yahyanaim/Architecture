/**
 * PostgreSQL connection pool (node-postgres / pg).
 *
 * ARCHITECTURE: infrastructure adapter detail — only database adapters in
 * `server/infrastructure` may import this. Domain and API layers interact
 * exclusively through repository ports.
 *
 * LIFECYCLE & HARDENING (System Design §2.4, §2.5, §7.1, §7.2):
 * - Lazily creates a bounded connection pool from `DATABASE_URL` with explicit
 *   `max`, `connectionTimeoutMillis`, `idleTimeoutMillis`, and `statement_timeout`.
 * - Attaches `pool.on('error')` so idle backend disconnects never crash Node.
 * - Supports `AsyncLocalStorage<pg.PoolClient>` via `runWithPgClient()` so any
 *   repository calling `pgExecutor.query()` automatically participates in an
 *   active `PgUnitOfWork` ACID transaction without changing port signatures.
 * - NOTE for PgBouncer transaction pooling: set a direct (non-pooled) URL for
 *   `migratePg()` since session-level `pg_advisory_lock` requires session affinity.
 */
import { AsyncLocalStorage } from 'async_hooks';
import pg from 'pg';
import {
  DATABASE_URL,
  IS_PROD,
  PG_SSL_REJECT_UNAUTHORIZED,
  PG_SSL_CA,
  PG_POOL_MAX,
  PG_CONNECTION_TIMEOUT_MS,
  PG_IDLE_TIMEOUT_MS,
  PG_STATEMENT_TIMEOUT_MS,
} from '../config/index';
import { logger } from './observability';
import { startSpan } from './telemetry';

const { Pool } = pg;

export interface PostgresQueryResult<R = any> {
  rows: R[];
  rowCount?: number | null;
}

export interface PostgresExecutor {
  query<R extends pg.QueryResultRow = any>(text: string, params?: any[]): Promise<PostgresQueryResult<R>>;
}

export interface PgPoolStats {
  active: boolean;
  totalCount: number;
  idleCount: number;
  waitingCount: number;
  max: number;
}

let pool: pg.Pool | null = null;
const txClientStorage = new AsyncLocalStorage<pg.PoolClient>();

/** Runs `fn` with `client` bound to the current async execution context. */
export function runWithPgClient<T>(client: pg.PoolClient, fn: () => Promise<T>): Promise<T> {
  return txClientStorage.run(client, fn);
}

/** Returns the active transactional `PoolClient`, if inside `PgUnitOfWork.run()`. */
export function getActivePgClient(): pg.PoolClient | undefined {
  return txClientStorage.getStore();
}

export function getPgPool(): pg.Pool {
  if (!pool) {
    if (!DATABASE_URL) {
      throw new Error('DATABASE_URL is not set in configuration');
    }
    const isLocalhost = DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1');
    const useSsl = IS_PROD && !isLocalhost;

    pool = new Pool({
      connectionString: DATABASE_URL,
      max: PG_POOL_MAX,
      connectionTimeoutMillis: PG_CONNECTION_TIMEOUT_MS,
      idleTimeoutMillis: PG_IDLE_TIMEOUT_MS,
      statement_timeout: PG_STATEMENT_TIMEOUT_MS,
      ssl: useSsl
        ? {
            rejectUnauthorized: PG_SSL_REJECT_UNAUTHORIZED,
            ...(PG_SSL_CA ? { ca: PG_SSL_CA } : {}),
          }
        : undefined,
    });

    // Prevent unhandled 'error' events from crashing the process when an idle
    // PostgreSQL backend terminates (network blip, server restart, failover).
    pool.on('error', (err) => {
      logger.error('[pg] unexpected idle client error', { error: err.message });
    });
  }
  return pool;
}

export function getPgPoolStats(): PgPoolStats {
  if (!pool) {
    return { active: false, totalCount: 0, idleCount: 0, waitingCount: 0, max: PG_POOL_MAX };
  }
  return {
    active: true,
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
    max: PG_POOL_MAX,
  };
}

export async function closePgPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

function sqlOperationName(text: string): string {
  const m = /^\s*([a-zA-Z]+)/.exec(text);
  return m?.[1]?.toUpperCase() || 'QUERY';
}

/**
 * Default shared Postgres executor backed by the active transaction client
 * (when inside `PgUnitOfWork`) or `getPgPool()` otherwise.
 */
export const pgExecutor: PostgresExecutor = {
  async query<R extends pg.QueryResultRow = any>(text: string, params?: any[]): Promise<PostgresQueryResult<R>> {
    const activeClient = getActivePgClient();
    const runner = activeClient ?? getPgPool();
    const op = sqlOperationName(text);

    return startSpan(
      `db.pg.${op}`,
      async (span) => {
        span.setAttribute('db.system', 'postgresql');
        span.setAttribute('db.operation', op);
        span.setAttribute('db.in_transaction', Boolean(activeClient));
        const result = await runner.query<R>(text, params);
        span.setAttribute('db.row_count', result.rowCount ?? result.rows.length);
        return {
          rows: result.rows,
          rowCount: result.rowCount,
        };
      },
      { 'db.system': 'postgresql' }
    );
  },
};
