import {
  IIdempotencyStore,
  IdempotencyRecord,
  IdempotencyRecordStatus,
  ReserveIdempotencyResult,
} from '../../domain/interfaces/IIdempotencyStore';
import { db } from '../database';

interface SqliteIdempotencyRow {
  key: string;
  org_id: string | null;
  user_id: string | null;
  request_path: string;
  request_hash: string;
  response_status: number;
  response_body: string;
  status?: string;
  created_at: string;
  expires_at: string;
}

function toRecord(row: SqliteIdempotencyRow): IdempotencyRecord {
  return {
    key: row.key,
    orgId: row.org_id,
    userId: row.user_id,
    requestPath: row.request_path,
    requestHash: row.request_hash,
    responseStatus: row.response_status,
    responseBody: row.response_body,
    status: (row.status as IdempotencyRecordStatus | undefined) ?? 'completed',
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

export class SqliteIdempotencyStore implements IIdempotencyStore {
  async get(key: string): Promise<IdempotencyRecord | null> {
    try {
      const row = db
        .prepare('SELECT * FROM idempotency_keys WHERE key = ?')
        .get(key) as SqliteIdempotencyRow | undefined;
      return row ? toRecord(row) : null;
    } catch {
      return null;
    }
  }

  async tryReserve(
    record: Omit<IdempotencyRecord, 'responseStatus' | 'responseBody' | 'status'>
  ): Promise<ReserveIdempotencyResult> {
    const nowIso = record.createdAt;
    // Reclaim expired key atomically before attempting reservation
    db.prepare('DELETE FROM idempotency_keys WHERE key = ? AND expires_at <= ? AND (org_id = ? OR org_id IS NULL)')
      .run(record.key, nowIso, record.orgId);

    const res = db
      .prepare(
        `INSERT OR IGNORE INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, 0, '', 'in_progress', ?, ?)`
      )
      .run(
        record.key,
        record.orgId,
        record.userId,
        record.requestPath,
        record.requestHash,
        record.createdAt,
        record.expiresAt
      );

    if (res.changes === 1) {
      return { outcome: 'acquired' };
    }

    const existing = await this.get(record.key);
    if (existing) {
      return { outcome: 'existing', record: existing };
    }
    return { outcome: 'acquired' };
  }

  async release(key: string): Promise<void> {
    try {
      db.prepare("DELETE FROM idempotency_keys WHERE key = ? AND status = 'in_progress'").run(key);
    } catch {
      // Non-blocking release
    }
  }

  async pruneExpired(nowIso: string = new Date().toISOString()): Promise<number> {
    try {
      const res = db.prepare('DELETE FROM idempotency_keys WHERE expires_at <= ?').run(nowIso);
      return res.changes;
    } catch {
      return 0;
    }
  }

  async upsert(record: IdempotencyRecord): Promise<void> {
    try {
      db.prepare(
        `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           response_status = excluded.response_status,
           response_body = excluded.response_body,
           status = excluded.status,
           expires_at = excluded.expires_at`
      ).run(
        record.key,
        record.orgId,
        record.userId,
        record.requestPath,
        record.requestHash,
        record.responseStatus,
        record.responseBody,
        record.status ?? 'completed',
        record.createdAt,
        record.expiresAt
      );
    } catch {
      // Non-blocking persistence failure
    }
  }
}
