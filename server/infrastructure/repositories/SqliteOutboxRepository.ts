import { db } from '../database';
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
  created_at: string;
  published_at: string | null;
}

function toEntity(r: Row): OutboxEvent {
  return new OutboxEvent(
    r.id,
    r.aggregate_type,
    r.aggregate_id,
    r.event_type,
    JSON.parse(r.payload),
    r.status as OutboxStatus,
    r.retry_count,
    r.last_error,
    new Date(r.created_at),
    r.published_at ? new Date(r.published_at) : null
  );
}

export class SqliteOutboxRepository implements IOutboxRepository {
  private hasExtendedColumns(): boolean {
    try {
      const cols = db.prepare('PRAGMA table_info(outbox_events)').all() as Array<{ name: string }>;
      return cols.some((c) => c.name === 'locked_at') && cols.some((c) => c.name === 'next_attempt_at');
    } catch {
      return false;
    }
  }

  async save(event: OutboxEvent): Promise<void> {
    db.prepare(
      `INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status, retry_count, last_error, created_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         status=excluded.status, retry_count=excluded.retry_count, last_error=excluded.last_error, published_at=excluded.published_at`
    ).run(
      event.id,
      event.aggregateType,
      event.aggregateId,
      event.eventType,
      JSON.stringify(event.payload),
      event.status,
      event.retryCount,
      event.lastError,
      event.createdAt.toISOString(),
      event.publishedAt?.toISOString() ?? null
    );
  }

  async fetchPending(limit = 20): Promise<OutboxEvent[]> {
    const nowIso = new Date().toISOString();
    const rows = (this.hasExtendedColumns()
      ? db
          .prepare(
            "SELECT * FROM outbox_events WHERE status = 'pending' AND (next_attempt_at IS NULL OR next_attempt_at <= ?) ORDER BY created_at ASC LIMIT ?"
          )
          .all(nowIso, limit)
      : db
          .prepare("SELECT * FROM outbox_events WHERE status = 'pending' ORDER BY created_at ASC LIMIT ?")
          .all(limit)) as Row[];
    return rows.map(toEntity);
  }

  async markProcessing(id: string, workerId = 'relay'): Promise<boolean> {
    const res = this.hasExtendedColumns()
      ? db
          .prepare(
            "UPDATE outbox_events SET status = 'processing', locked_by = ?, locked_at = ? WHERE id = ? AND status = 'pending'"
          )
          .run(workerId, new Date().toISOString(), id)
      : db
          .prepare("UPDATE outbox_events SET status = 'processing' WHERE id = ? AND status = 'pending'")
          .run(id);
    return res.changes > 0;
  }

  async markPublished(id: string): Promise<void> {
    if (this.hasExtendedColumns()) {
      db.prepare(
        "UPDATE outbox_events SET status = 'published', published_at = ?, locked_by = NULL, locked_at = NULL WHERE id = ?"
      ).run(new Date().toISOString(), id);
    } else {
      db.prepare(
        "UPDATE outbox_events SET status = 'published', published_at = ? WHERE id = ?"
      ).run(new Date().toISOString(), id);
    }
  }

  async markFailed(id: string, error: string, maxRetries = 5, nextAttemptAt?: Date): Promise<void> {
    const safeError = String(redactPII(error)).slice(0, 1000);
    // Single atomic SQL update — avoids read-check-write race condition (§3.2, §6.4)
    if (this.hasExtendedColumns()) {
      const nextIso = (nextAttemptAt ?? new Date(Date.now() + 5000)).toISOString();
      db.prepare(
        `UPDATE outbox_events
         SET retry_count = retry_count + 1,
             status = CASE WHEN retry_count + 1 >= ? THEN 'failed' ELSE 'pending' END,
             last_error = ?,
             next_attempt_at = ?,
             locked_by = NULL,
             locked_at = NULL
         WHERE id = ?`
      ).run(maxRetries, safeError, nextIso, id);
    } else {
      db.prepare(
        `UPDATE outbox_events
         SET retry_count = retry_count + 1,
             status = CASE WHEN retry_count + 1 >= ? THEN 'failed' ELSE 'pending' END,
             last_error = ?
         WHERE id = ?`
      ).run(maxRetries, safeError, id);
    }
  }

  async reclaimStaleProcessing(staleBeforeIso: string): Promise<number> {
    if (!this.hasExtendedColumns()) return 0;
    const res = db
      .prepare(
        "UPDATE outbox_events SET status = 'pending', locked_by = NULL, locked_at = NULL WHERE status = 'processing' AND locked_at IS NOT NULL AND locked_at < ?"
      )
      .run(staleBeforeIso);
    return res.changes;
  }

  async prunePublished(olderThanIso: string): Promise<number> {
    const res = db
      .prepare("DELETE FROM outbox_events WHERE status = 'published' AND published_at IS NOT NULL AND published_at < ?")
      .run(olderThanIso);
    return res.changes;
  }
}
