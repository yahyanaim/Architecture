import { PostgresExecutor, pgExecutor } from '../pg';
import { IOutboxRepository } from '../../domain/interfaces/IOutboxRepository';
import { OutboxEvent, OutboxStatus } from '../../domain/entities/OutboxEvent';
import { redactPII } from '../observability';

interface Row {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  payload: string;
  status: string;
  retry_count: number;
  last_error: string | null;
  created_at: string | Date;
  published_at: string | Date | null;
}

function toEntity(r: Row): OutboxEvent {
  return new OutboxEvent(
    r.id,
    r.aggregate_type,
    r.aggregate_id,
    r.event_type,
    typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
    r.status as OutboxStatus,
    r.retry_count,
    r.last_error,
    new Date(r.created_at),
    r.published_at ? new Date(r.published_at) : null
  );
}

export class PgOutboxRepository implements IOutboxRepository {
  private db: PostgresExecutor;

  constructor(db?: PostgresExecutor) {
    this.db = db ?? pgExecutor;
  }

  async save(event: OutboxEvent): Promise<void> {
    await this.db.query(
      `INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status, retry_count, last_error, created_at, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT(id) DO UPDATE SET
         status = EXCLUDED.status,
         retry_count = EXCLUDED.retry_count,
         last_error = EXCLUDED.last_error,
         published_at = EXCLUDED.published_at`,
      [
        event.id,
        event.aggregateType,
        event.aggregateId,
        event.eventType,
        JSON.stringify(event.payload),
        event.status,
        event.retryCount,
        event.lastError,
        event.createdAt.toISOString(),
        event.publishedAt?.toISOString() ?? null,
      ]
    );
  }

  async fetchPending(limit = 20): Promise<OutboxEvent[]> {
    const res = await this.db.query<Row>(
      "SELECT * FROM outbox_events WHERE status = 'pending' AND (next_attempt_at IS NULL OR next_attempt_at <= $1) ORDER BY created_at ASC LIMIT $2",
      [new Date().toISOString(), limit]
    );
    return res.rows.map(toEntity);
  }

  async markProcessing(id: string, workerId = 'relay'): Promise<boolean> {
    const res = await this.db.query(
      "UPDATE outbox_events SET status = 'processing', locked_by = $1, locked_at = $2 WHERE id = $3 AND status = 'pending'",
      [workerId, new Date().toISOString(), id]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async markPublished(id: string): Promise<void> {
    await this.db.query(
      "UPDATE outbox_events SET status = 'published', published_at = $1, locked_by = NULL, locked_at = NULL WHERE id = $2",
      [new Date().toISOString(), id]
    );
  }

  async markFailed(id: string, error: string, maxRetries = 5, nextAttemptAt?: Date): Promise<void> {
    const safeError = String(redactPII(error)).slice(0, 1000);
    const nextIso = (nextAttemptAt ?? new Date(Date.now() + 5000)).toISOString();
    // Single atomic SQL statement (eliminates read-check-write race condition)
    await this.db.query(
      `UPDATE outbox_events
       SET retry_count = retry_count + 1,
           status = CASE WHEN retry_count + 1 >= $1 THEN 'failed' ELSE 'pending' END,
           last_error = $2,
           next_attempt_at = $3,
           locked_by = NULL,
           locked_at = NULL
       WHERE id = $4`,
      [maxRetries, safeError, nextIso, id]
    );
  }

  async reclaimStaleProcessing(staleBeforeIso: string): Promise<number> {
    const res = await this.db.query(
      "UPDATE outbox_events SET status = 'pending', locked_by = NULL, locked_at = NULL WHERE status = 'processing' AND locked_at IS NOT NULL AND locked_at < $1",
      [staleBeforeIso]
    );
    return res.rowCount ?? 0;
  }

  async prunePublished(olderThanIso: string): Promise<number> {
    const res = await this.db.query(
      "DELETE FROM outbox_events WHERE status = 'published' AND published_at IS NOT NULL AND published_at < $1",
      [olderThanIso]
    );
    return res.rowCount ?? 0;
  }
}

export { PgOutboxRepository as PostgresOutboxRepository };
