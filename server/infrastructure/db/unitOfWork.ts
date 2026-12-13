import { AsyncLocalStorage } from 'async_hooks';
import type Database from 'better-sqlite3';
import type pg from 'pg';
import { IUnitOfWork } from '../../domain/interfaces/IUnitOfWork';
import { db as defaultSqliteDb } from '../database';
import { getPgPool, getActivePgClient, runWithPgClient } from '../pg';
import { logger } from '../observability';

/**
 * Detects transient database deadlock / serialization / busy errors that are
 * safe to retry with bounded randomized jitter (System Design §2.4, §3.4).
 *   - PostgreSQL `40P01`: deadlock_detected
 *   - PostgreSQL `40001`: serialization_failure
 *   - SQLite `SQLITE_BUSY` / `SQLITE_LOCKED`
 */
export function isRetryableDbError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; message?: string };
  if (e.code === '40P01' || e.code === '40001' || e.code === 'SQLITE_BUSY' || e.code === 'SQLITE_LOCKED') {
    return true;
  }
  const msg = (e.message || '').toLowerCase();
  return msg.includes('deadlock detected') || msg.includes('database is locked') || msg.includes('could not serialize access');
}

function jitterDelayMs(attempt: number, baseMs = 25, maxMs = 500): number {
  const exp = Math.min(maxMs, baseMs * Math.pow(2, attempt));
  return Math.floor(exp * (0.5 + Math.random() * 0.5));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const sqliteTxDepth = new AsyncLocalStorage<number>();

/**
 * SQLite ACID UnitOfWork.
 *
 * Because `better-sqlite3` shares a single native connection per handle while
 * domain service callbacks are `async`, top-level transactions are serialized
 * through an in-process promise queue so concurrent `Promise.all` requests never
 * interleave `BEGIN` statements. Nested calls inside the same async context use
 * SQL `SAVEPOINT`s cleanly.
 */
export class SqliteUnitOfWork implements IUnitOfWork {
  private queueTail: Promise<void> = Promise.resolve();
  private savepointSeq = 0;

  constructor(
    private readonly sqliteDb: Database.Database = defaultSqliteDb,
    private readonly maxRetries = 3
  ) {}

  async run<T>(work: () => Promise<T>): Promise<T> {
    const currentDepth = sqliteTxDepth.getStore() ?? 0;

    // Nested transaction inside an already-owned top-level transaction -> SAVEPOINT
    if (currentDepth > 0) {
      const sp = `sp_${++this.savepointSeq}`;
      this.sqliteDb.exec(`SAVEPOINT ${sp}`);
      try {
        const result = await sqliteTxDepth.run(currentDepth + 1, work);
        this.sqliteDb.exec(`RELEASE SAVEPOINT ${sp}`);
        return result;
      } catch (err) {
        try {
          this.sqliteDb.exec(`ROLLBACK TO SAVEPOINT ${sp}`);
          this.sqliteDb.exec(`RELEASE SAVEPOINT ${sp}`);
        } catch {
          // Ignore secondary rollback errors
        }
        throw err;
      }
    }

    // Serialize top-level async transactions on the single SQLite handle
    let releaseGate!: () => void;
    const prev = this.queueTail;
    this.queueTail = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });
    await prev;

    try {
      for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
        let started = false;
        try {
          this.sqliteDb.exec('BEGIN IMMEDIATE');
          started = true;
          const result = await sqliteTxDepth.run(1, work);
          this.sqliteDb.exec('COMMIT');
          return result;
        } catch (err) {
          if (started) {
            try {
              this.sqliteDb.exec('ROLLBACK');
            } catch {
              // Already rolled back
            }
          }
          if (isRetryableDbError(err) && attempt < this.maxRetries) {
            const delay = jitterDelayMs(attempt);
            logger.warn('[uow:sqlite] retrying after transient lock/busy error', {
              attempt: attempt + 1,
              delayMs: delay,
              error: (err as Error).message,
            });
            await sleep(delay);
            continue;
          }
          throw err;
        }
      }
      throw new Error('Unreachable UnitOfWork retry loop exit');
    } finally {
      releaseGate();
    }
  }
}

/**
 * PostgreSQL ACID UnitOfWork backed by `pg.Pool` + `AsyncLocalStorage`.
 *
 * Any repository calling `pgExecutor.query()` inside `work()` automatically
 * runs on the checked-out transactional `PoolClient`. Retries `40P01` deadlocks
 * and `40001` serialization failures with bounded randomized jitter.
 */
export class PgUnitOfWork implements IUnitOfWork {
  private savepointSeq = 0;

  constructor(
    private readonly poolFactory: () => pg.Pool = getPgPool,
    private readonly maxRetries = 3
  ) {}

  async run<T>(work: () => Promise<T>): Promise<T> {
    const existingClient = getActivePgClient();

    // Nested transaction inside an active PgUnitOfWork -> SAVEPOINT
    if (existingClient) {
      const sp = `sp_${++this.savepointSeq}`;
      await existingClient.query(`SAVEPOINT ${sp}`);
      try {
        const result = await work();
        await existingClient.query(`RELEASE SAVEPOINT ${sp}`);
        return result;
      } catch (err) {
        await existingClient.query(`ROLLBACK TO SAVEPOINT ${sp}`).catch(() => {});
        await existingClient.query(`RELEASE SAVEPOINT ${sp}`).catch(() => {});
        throw err;
      }
    }

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const client = await this.poolFactory().connect();
      let started = false;
      try {
        await client.query('BEGIN');
        started = true;
        const result = await runWithPgClient(client, work);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        if (started) {
          await client.query('ROLLBACK').catch(() => {});
        }
        if (isRetryableDbError(err) && attempt < this.maxRetries) {
          const delay = jitterDelayMs(attempt);
          logger.warn('[uow:pg] retrying after deadlock/serialization failure', {
            attempt: attempt + 1,
            delayMs: delay,
            code: (err as { code?: string }).code,
            error: (err as Error).message,
          });
          await sleep(delay);
          continue;
        }
        throw err;
      } finally {
        client.release();
      }
    }

    throw new Error('Unreachable PgUnitOfWork retry loop exit');
  }
}
