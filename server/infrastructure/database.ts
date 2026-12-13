/**
 * SQLite connection (better-sqlite3).
 *
 * ARCHITECTURE: infrastructure adapter detail — nothing outside
 * `server/infrastructure` may import this. Domain code depends on repository
 * PORTS (`server/domain/interfaces`); routes/services receive repositories,
 * never this handle. To move to Postgres/Neon: implement the same ports
 * against `@neondatabase/serverless` (see `PostgresUserRepository` stub),
 * point `SharedUserRepository` at it, and reuse `db/migrations` (standard
 * SQL, TEXT timestamps — no SQLite-only functions).
 *
 * STORAGE LIFECYCLE: `DB_PATH` (or `data/app.db`); WAL mode so readers never
 * block writers; foreign keys enforced. `NODE_ENV=test` uses an isolated
 * in-memory DB so tests never touch dev data.
 */
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { IS_TEST, DB_PATH as CONFIG_DB_PATH, DATA_DIR, SQLITE_BUSY_TIMEOUT_MS } from '../config/index';

function resolvePath(): string {
  if (IS_TEST) return ':memory:';
  if (CONFIG_DB_PATH) return path.resolve(CONFIG_DB_PATH);
  const baseDataDir = DATA_DIR ? path.resolve(DATA_DIR) : path.resolve(process.cwd(), 'data');
  return path.join(baseDataDir, 'app.db');
}

const dbPath = resolvePath();
if (dbPath !== ':memory:') {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

export const db = new Database(dbPath);

if (dbPath !== ':memory:') {
  db.pragma('journal_mode = WAL');
}
db.pragma('foreign_keys = ON');
db.pragma(`busy_timeout = ${SQLITE_BUSY_TIMEOUT_MS}`);

export const DB_PATH = dbPath;

/** Closes the SQLite database handle cleanly on shutdown. */
export function closeDb(): void {
  try {
    if (db.open) {
      db.close();
    }
  } catch (err) {
    // Ignore close errors during process teardown
  }
}
