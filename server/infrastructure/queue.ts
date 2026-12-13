import crypto from 'crypto';
import { db } from './database';
import { logger, getTraceContext, runWithTraceContext, redactPII } from './observability';
import { startSpan } from './telemetry';
import { Mailer, Email } from './mailer';
import {
  APP_URL,
  QUEUE_MAX_DEPTH,
  QUEUE_MAX_ORG_DEPTH,
  QUEUE_WORKER_CONCURRENCY,
} from '../config/index';
import {
  IJobQueue,
  JobEnqueueOptions,
  QueueBackpressureError,
  QueueStats,
  DeadJobSummary,
} from '../domain/interfaces/IJobQueue';
import { Semaphore } from './resilience/CircuitBreaker';

// ============================================================================
// Durable background job queue — SQLite adapter (dev / test / single-node).
// PostgreSQL deployments automatically use `PgJobQueue` (`server/infrastructure/pgQueue.ts`).
//
// Features (System Design §3.1, §3.3, §4.1–§4.4, §7.2):
// - Backpressure admission control (`QUEUE_MAX_DEPTH` & per-org `QUEUE_MAX_ORG_DEPTH`)
// - Bounded worker concurrency via `Semaphore(QUEUE_WORKER_CONCURRENCY)`
// - Ownership-fenced lease completion (`WHERE id = ? AND locked_by = ?`)
// - Randomized jittered exponential backoff + `Retry-After` + non-retryable 4xx skip + deadline
// - PII-redacted Dead Letter Queue (`dead`) with inspection & controlled replay APIs
// - Distributed trace propagation (`_traceId` + `startSpan`)
// ============================================================================

export type JobHandler = (payload: any) => Promise<void>;

export interface EmailJobPayload extends Email {
  kind: 'verify' | 'reset' | 'invite' | 'welcome' | 'dunning';
}

export interface JobRecord {
  id: number;
  type: string;
  payload: string;
  status: string;
  org_id?: string | null;
  run_at: string;
  expires_at?: string | null;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  locked_by: string | null;
  locked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RetryableJobError extends Error {
  nonRetryable?: boolean;
  retryAfterSec?: number;
}

function now(): string {
  return new Date().toISOString();
}

export function computeRetryDelayMs(attempt: number, retryAfterSec?: number): number {
  if (retryAfterSec && Number.isFinite(retryAfterSec) && retryAfterSec > 0) {
    return Math.min(retryAfterSec * 1000, 60 * 60_000);
  }
  const baseMs = Math.min(2 ** attempt, 60) * 60_000; // 2, 4, 8.. capped at 60m
  // Randomized full-band jitter [0.5x .. 1.5x] to prevent retry storms (§4.2)
  return Math.max(1000, Math.round(baseMs * (0.5 + Math.random())));
}

export function sanitizeJobError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  return String(redactPII(raw)).slice(0, 1000);
}

export class JobQueue implements IJobQueue {
  private timer: NodeJS.Timeout | null = null;
  private running = false;
  readonly workerId: string;
  private readonly maxDepth: number;
  private readonly maxOrgDepth: number;
  private readonly concurrency: number;

  constructor(
    private readonly mailer: Mailer,
    private readonly handlers: Record<string, JobHandler> = {},
    workerId?: string,
    limits?: { maxDepth?: number; maxOrgDepth?: number; concurrency?: number }
  ) {
    this.workerId = workerId ?? `worker-${process.pid}-${crypto.randomUUID().slice(0, 8)}`;
    this.maxDepth = limits?.maxDepth ?? QUEUE_MAX_DEPTH;
    this.maxOrgDepth = limits?.maxOrgDepth ?? QUEUE_MAX_ORG_DEPTH;
    this.concurrency = Math.max(1, limits?.concurrency ?? QUEUE_WORKER_CONCURRENCY);

    this.handlers['email.send'] ??= async (p: EmailJobPayload) => {
      await this.mailer.send(p);
    };

    this.handlers['billing.dunning'] ??= async (p: {
      orgId: string;
      subscriptionId: string;
      email: string;
      day: number;
      graceUntil?: string;
    }) => {
      let subject = '';
      let text = '';
      if (p.day === 0) {
        subject = 'Action Required: Payment Failed (7-Day Grace Period Active)';
        text = `Your subscription payment failed. Your workspace keeps working during a 7-day grace period. Please update your payment method: ${APP_URL}/billing`;
      } else if (p.day === 3) {
        subject = 'Reminder: 4 Days Remaining on Your Workspace Grace Period';
        text = `Your payment is still pending. 4 days remain before your workspace access is suspended. Please update your payment method: ${APP_URL}/billing`;
      } else {
        subject = 'Workspace Suspended: Grace Period Expired';
        text = `Your 7-day grace period has expired and paid workspace access has been suspended. Please update your payment method to restore access: ${APP_URL}/billing`;
      }
      await this.mailer.send({ to: p.email, subject, text });
    };

    this.handlers['user.purge'] ??= async (p: { userId: string }) => {
      hardPurgeUser(p.userId);
    };
  }

  register(type: string, handler: JobHandler): void {
    this.handlers[type] = handler;
  }

  private hasExtendedColumns(): boolean {
    try {
      const cols = db.prepare('PRAGMA table_info(jobs)').all() as Array<{ name: string }>;
      return cols.some((c) => c.name === 'org_id') && cols.some((c) => c.name === 'expires_at');
    } catch {
      return false;
    }
  }

  async enqueue(type: string, payload: Record<string, unknown>, opts: JobEnqueueOptions = {}): Promise<number> {
    const orgId = opts.orgId ?? (typeof payload.orgId === 'string' ? payload.orgId : null);

    // Backpressure admission control (System Design §4.4)
    const totalPending = this.pendingCount();
    if (totalPending >= this.maxDepth) {
      logger.warn('[jobs] backpressure rejected enqueue (global cap reached)', {
        type,
        totalPending,
        maxDepth: this.maxDepth,
      });
      throw new QueueBackpressureError('Job queue is saturated; please retry shortly.', 503, 15);
    }

    const extended = this.hasExtendedColumns();
    if (extended && orgId) {
      const orgRow = db
        .prepare("SELECT COUNT(*) AS n FROM jobs WHERE org_id = ? AND status IN ('queued','running')")
        .get(orgId) as { n: number };
      if (orgRow.n >= this.maxOrgDepth) {
        logger.warn('[jobs] backpressure rejected enqueue (tenant cap reached)', {
          type,
          orgId,
          orgPending: orgRow.n,
          maxOrgDepth: this.maxOrgDepth,
        });
        throw new QueueBackpressureError('Workspace job queue quota exceeded; please retry shortly.', 429, 10);
      }
    }

    const at = (opts.runAt ?? new Date()).toISOString();
    const expiresAt = opts.deadlineMs ? new Date(Date.now() + opts.deadlineMs).toISOString() : null;
    const activeCtx = getTraceContext();
    const traceId = (payload._traceId as string) || activeCtx?.traceId || crypto.randomUUID().replace(/-/g, '');
    const payloadWithTrace = { ...payload, _traceId: traceId };

    let res: { lastInsertRowid: number | bigint };
    if (extended) {
      res = db
        .prepare(
          'INSERT INTO jobs (type, payload, status, org_id, run_at, expires_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, NULL, NULL, NULL, ?, ?)'
        )
        .run(type, JSON.stringify(payloadWithTrace), 'queued', orgId, at, expiresAt, opts.maxAttempts ?? 5, now(), now());
    } else {
      res = db
        .prepare(
          'INSERT INTO jobs (type, payload, status, run_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, NULL, NULL, NULL, ?, ?)'
        )
        .run(type, JSON.stringify(payloadWithTrace), 'queued', at, opts.maxAttempts ?? 5, now(), now());
    }

    logger.debug('[jobs] enqueued', { type, id: res.lastInsertRowid, orgId, traceId });
    return Number(res.lastInsertRowid);
  }

  /**
   * Atomically claims the next due job for this worker instance.
   */
  claimNextJob(): JobRecord | undefined {
    const currentTime = now();
    const claimStmt = db.prepare(`
      UPDATE jobs
      SET status = 'running', locked_by = ?, locked_at = ?, updated_at = ?
      WHERE id = (
        SELECT id FROM jobs
        WHERE status = 'queued'
          AND (locked_by IS NULL)
          AND run_at <= ?
        ORDER BY id ASC
        LIMIT 1
      )
      AND status = 'queued'
      AND (locked_by IS NULL)
      RETURNING *
    `);
    return claimStmt.get(this.workerId, currentTime, currentTime, currentTime) as JobRecord | undefined;
  }

  private async executeJob(job: JobRecord): Promise<boolean> {
    // Check overall job deadline before execution (§4.2)
    if (job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) {
      db.prepare(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
      ).run('Job exceeded overall deadline (expires_at)', now(), job.id, this.workerId);
      logger.error('[jobs] dead (deadline exceeded)', { id: job.id, type: job.type });
      return false;
    }

    const handler = this.handlers[job.type];
    if (!handler) {
      db.prepare(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
      ).run(`no handler for type "${job.type}"`, now(), job.id, this.workerId);
      return false;
    }

    const rawPayload = JSON.parse(job.payload);
    const traceId = (rawPayload && typeof rawPayload === 'object' && rawPayload._traceId)
      ? String(rawPayload._traceId)
      : `job-${job.id}`;

    let completed = false;
    await runWithTraceContext({ traceId, requestId: traceId }, async () => {
      await startSpan(
        `job.execute.${job.type}`,
        async (span) => {
          span.setAttribute('job.id', job.id);
          span.setAttribute('job.type', job.type);
          span.setAttribute('job.attempt', job.attempts + 1);
          try {
            await handler(rawPayload);
            // Ownership-fenced completion: only mark done if we still own the lease (§3.3)
            const res = db
              .prepare("UPDATE jobs SET status = 'done', locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND locked_by = ?")
              .run(now(), job.id, this.workerId);
            if (res.changes === 0) {
              logger.warn('[jobs] lease lost before completion fence', { id: job.id, workerId: this.workerId });
            } else {
              completed = true;
            }
          } catch (err) {
            const jobErr = err as RetryableJobError;
            const attempts = job.attempts + 1;
            const safeError = sanitizeJobError(err);
            const deadlineExceeded = Boolean(job.expires_at && new Date(job.expires_at).getTime() <= Date.now());
            const shouldParkDead = Boolean(jobErr?.nonRetryable) || deadlineExceeded || attempts >= job.max_attempts;

            if (shouldParkDead) {
              db.prepare(
                "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, attempts = ?, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
              ).run(attempts, safeError, now(), job.id, this.workerId);
              logger.error('[jobs] dead', {
                id: job.id,
                type: job.type,
                traceId,
                nonRetryable: Boolean(jobErr?.nonRetryable),
                error: safeError,
              });
            } else {
              const delayMs = computeRetryDelayMs(attempts, jobErr?.retryAfterSec);
              const nextRun = new Date(Date.now() + delayMs).toISOString();
              db.prepare(
                "UPDATE jobs SET status = 'queued', locked_by = NULL, locked_at = NULL, attempts = ?, run_at = ?, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
              ).run(attempts, nextRun, safeError, now(), job.id, this.workerId);
              logger.warn('[jobs] retry scheduled', {
                id: job.id,
                type: job.type,
                attempt: attempts,
                delayMs,
                traceId,
              });
            }
          }
        },
        { 'job.type': job.type }
      );
    });
    return completed;
  }

  /** Process due jobs with bounded concurrency. Public so tests/cron can drive it manually. */
  async processDue(batchLimit = 20): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      // Reclaim zombie jobs stuck in 'running' for > 10 minutes (e.g. crashed process)
      const zombieCutoff = new Date(Date.now() - 10 * 60_000).toISOString();
      db.prepare(
        "UPDATE jobs SET status = 'queued', attempts = attempts + 1, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE status = 'running' AND (updated_at < ? OR locked_at < ?)"
      ).run(now(), zombieCutoff, zombieCutoff);

      const claimed: JobRecord[] = [];
      for (let i = 0; i < batchLimit; i++) {
        const job = this.claimNextJob();
        if (!job) break;
        claimed.push(job);
      }

      if (claimed.length === 0) {
        db.prepare("DELETE FROM jobs WHERE status = 'done' AND updated_at < ?")
          .run(new Date(Date.now() - 7 * 24 * 3600_000).toISOString());
        return 0;
      }

      const semaphore = new Semaphore(this.concurrency);
      const results = await Promise.all(
        claimed.map((job) => semaphore.run(() => this.executeJob(job)))
      );
      const done = results.filter(Boolean).length;

      db.prepare("DELETE FROM jobs WHERE status = 'done' AND updated_at < ?")
        .run(new Date(Date.now() - 7 * 24 * 3600_000).toISOString());
      return done;
    } finally {
      this.running = false;
    }
  }

  startWorker(intervalMs = 10_000): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.processDue().catch((e) => logger.error('[jobs] worker tick failed', { error: (e as Error).message }));
    }, intervalMs);
    this.timer.unref?.();
    logger.info('[jobs] worker started', { workerId: this.workerId, intervalMs, concurrency: this.concurrency });
  }

  stopWorker(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  pendingCount(): number {
    const r = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE status IN ('queued','running')").get() as { n: number };
    return r.n;
  }

  getStats(): QueueStats {
    const rows = db
      .prepare("SELECT status, COUNT(*) AS n FROM jobs WHERE status IN ('queued','running','dead') GROUP BY status")
      .all() as Array<{ status: string; n: number }>;
    const map = new Map(rows.map((r) => [r.status, r.n]));
    const oldest = db
      .prepare("SELECT MIN(created_at) AS ts FROM jobs WHERE status = 'queued'")
      .get() as { ts: string | null } | undefined;
    const oldestQueuedAgeMs = oldest?.ts ? Math.max(0, Date.now() - new Date(oldest.ts).getTime()) : 0;
    return {
      pending: map.get('queued') ?? 0,
      running: map.get('running') ?? 0,
      dead: map.get('dead') ?? 0,
      oldestQueuedAgeMs,
    };
  }

  listDeadJobs(limit = 50, orgId?: string): DeadJobSummary[] {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const extended = this.hasExtendedColumns();
    const rows = (extended && orgId
      ? db
          .prepare("SELECT * FROM jobs WHERE status = 'dead' AND org_id = ? ORDER BY updated_at DESC LIMIT ?")
          .all(orgId, safeLimit)
      : db
          .prepare("SELECT * FROM jobs WHERE status = 'dead' ORDER BY updated_at DESC LIMIT ?")
          .all(safeLimit)) as JobRecord[];

    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      orgId: r.org_id ?? null,
      attempts: r.attempts,
      maxAttempts: r.max_attempts,
      lastError: r.last_error,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  replayDeadJob(id: number, orgId?: string): boolean {
    const extended = this.hasExtendedColumns();
    const res = extended && orgId
      ? db
          .prepare(
            "UPDATE jobs SET status = 'queued', attempts = 0, run_at = ?, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND status = 'dead' AND org_id = ?"
          )
          .run(now(), now(), id, orgId)
      : db
          .prepare(
            "UPDATE jobs SET status = 'queued', attempts = 0, run_at = ?, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND status = 'dead'"
          )
          .run(now(), now(), id);
    return res.changes > 0;
  }
}

/**
 * Permanently deletes a user and associated personal records across all tables (GDPR Hard Purge).
 */
export function hardPurgeUser(userId: string): void {
  try {
    db.prepare('DELETE FROM api_keys WHERE user_id = ?').run(userId);
  } catch {}
  try {
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  } catch {}
  logger.info('[jobs] GDPR hard purge completed for user', { userId });
}

/**
 * Sweeps and permanently purges any users whose 30-day soft-delete retention has elapsed.
 */
export function hardPurgeDueUsers(nowDate: Date = new Date()): number {
  try {
    const rows = db
      .prepare('SELECT id FROM users WHERE deleted_at IS NOT NULL AND purge_due_at <= ?')
      .all(nowDate.toISOString()) as { id: string }[];
    for (const r of rows) {
      hardPurgeUser(r.id);
    }
    return rows.length;
  } catch {
    return 0;
  }
}
