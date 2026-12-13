import {
  IIdempotencyStore,
  IdempotencyRecord,
  IdempotencyRecordStatus,
  ReserveIdempotencyResult,
} from '../../domain/interfaces/IIdempotencyStore';
import { pgExecutor } from '../pg';

interface PgIdempotencyRow {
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

function toRecord(row: PgIdempotencyRow): IdempotencyRecord {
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

export class PgIdempotencyStore implements IIdempotencyStore {
  async get(key: string): Promise<IdempotencyRecord | null> {
    try {
      const result = await pgExecutor.query<PgIdempotencyRow>(
        'SELECT * FROM idempotency_keys WHERE key = $1',
        [key]
      );
      const row = result.rows[0];
      return row ? toRecord(row) : null;
    } catch {
      return null;
    }
  }

  async tryReserve(
    record: Omit<IdempotencyRecord, 'responseStatus' | 'responseBody' | 'status'>
  ): Promise<ReserveIdempotencyResult> {
    await pgExecutor.query(
      'DELETE FROM idempotency_keys WHERE key = $1 AND expires_at <= $2 AND (org_id = $3 OR org_id IS NULL)',
      [record.key, record.createdAt, record.orgId]
    );

    const res = await pgExecutor.query(
      `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, 0, '', 'in_progress', $6, $7)
       ON CONFLICT(key) DO NOTHING`,
      [
        record.key,
        record.orgId,
        record.userId,
        record.requestPath,
        record.requestHash,
        record.createdAt,
        record.expiresAt,
      ]
    );

    if ((res.rowCount ?? 0) === 1) {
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
      await pgExecutor.query("DELETE FROM idempotency_keys WHERE key = $1 AND status = 'in_progress'", [key]);
    } catch {
      // Non-blocking release
    }
  }

  async pruneExpired(nowIso: string = new Date().toISOString()): Promise<number> {
    try {
      const res = await pgExecutor.query('DELETE FROM idempotency_keys WHERE expires_at <= $1', [nowIso]);
      return res.rowCount ?? 0;
    } catch {
      return 0;
    }
  }

  async upsert(record: IdempotencyRecord): Promise<void> {
    try {
      await pgExecutor.query(
        `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT(key) DO UPDATE SET
           response_status = EXCLUDED.response_status,
           response_body = EXCLUDED.response_body,
           status = EXCLUDED.status,
           expires_at = EXCLUDED.expires_at`,
        [
          record.key,
          record.orgId,
          record.userId,
          record.requestPath,
          record.requestHash,
          record.responseStatus,
          record.responseBody,
          record.status ?? 'completed',
          record.createdAt,
          record.expiresAt,
        ]
      );
    } catch {
      // Non-blocking persistence failure
    }
  }
}
