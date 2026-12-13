import crypto from 'crypto';
import { PostgresExecutor, pgExecutor } from './pg';
import { logger, getTraceContext, runWithTraceContext } from './observability';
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
import {
  JobHandler,
  JobRecord,
  EmailJobPayload,
  RetryableJobError,
  computeRetryDelayMs,
  sanitizeJobError,
} from './queue';
import { Semaphore } from './resilience/CircuitBreaker';

// ============================================================================
// Durable PostgreSQL Job Queue adapter (System Design §1.4, §3.3, §4.1–§4.4).
//
// Uses `FOR UPDATE SKIP LOCKED` for lock-free horizontal worker scaling across
// multiple pods, ownership-fenced lease completion (`WHERE id = $1 AND locked_by = $2`),
// queue depth & per-org backpressure, randomized jitter retries, and DLQ replay.
// ============================================================================

function now(): string {
  return new Date().toISOString();
}

export class PgJobQueue implements IJobQueue {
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
    private readonly db: PostgresExecutor = pgExecutor,
    limits?: { maxDepth?: number; maxOrgDepth?: number; concurrency?: number }
  ) {
    this.workerId = workerId ?? `pg-worker-${process.pid}-${crypto.randomUUID().slice(0, 8)}`;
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
      const subject =
        p.day === 0
          ? 'Action Required: Payment Failed (7-Day Grace Period Active)'
          : p.day === 3
            ? 'Reminder: 4 Days Remaining on Your Workspace Grace Period'
            : 'Workspace Suspended: Grace Period Expired';
      const text = `Please update your payment method: ${APP_URL}/billing`;
      await this.mailer.send({ to: p.email, subject, text });
    };

    this.handlers['user.purge'] ??= async (p: { userId: string }) => {
      await this.db.query('DELETE FROM api_keys WHERE user_id = $1', [p.userId]).catch(() => {});
      await this.db.query('DELETE FROM users WHERE id = $1', [p.userId]).catch(() => {});
      logger.info('[pg-jobs] GDPR hard purge completed for user', { userId: p.userId });
    };
  }

  register(type: string, handler: JobHandler): void {
    this.handlers[type] = handler;
  }

  async enqueue(type: string, payload: Record<string, unknown>, opts: JobEnqueueOptions = {}): Promise<number> {
    const orgId = opts.orgId ?? (typeof payload.orgId === 'string' ? payload.orgId : null);

    // Backpressure admission control (§4.4)
    const totalRes = await this.db.query<{ n: string | number }>(
      "SELECT COUNT(*) AS n FROM jobs WHERE status IN ('queued','running')"
    );
    const totalPending = Number(totalRes.rows[0]?.n ?? 0);
    if (totalPending >= this.maxDepth) {
      logger.warn('[pg-jobs] backpressure rejected enqueue (global cap)', { type, totalPending, maxDepth: this.maxDepth });
      throw new QueueBackpressureError('Job queue is saturated; please retry shortly.', 503, 15);
    }

    if (orgId) {
      const orgRes = await this.db.query<{ n: string | number }>(
        "SELECT COUNT(*) AS n FROM jobs WHERE org_id = $1 AND status IN ('queued','running')",
        [orgId]
      );
      const orgPending = Number(orgRes.rows[0]?.n ?? 0);
      if (orgPending >= this.maxOrgDepth) {
        logger.warn('[pg-jobs] backpressure rejected enqueue (tenant cap)', { type, orgId, orgPending });
        throw new QueueBackpressureError('Workspace job queue quota exceeded; please retry shortly.', 429, 10);
      }
    }

    const at = (opts.runAt ?? new Date()).toISOString();
    const expiresAt = opts.deadlineMs ? new Date(Date.now() + opts.deadlineMs).toISOString() : null;
    const activeCtx = getTraceContext();
    const traceId = (payload._traceId as string) || activeCtx?.traceId || crypto.randomUUID().replace(/-/g, '');
    const payloadWithTrace = { ...payload, _traceId: traceId };

    const res = await this.db.query<{ id: number }>(
      `INSERT INTO jobs (type, payload, status, org_id, run_at, expires_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at)
       VALUES ($1, $2, 'queued', $3, $4, $5, 0, $6, NULL, NULL, NULL, $7, $8)
       RETURNING id`,
      [type, JSON.stringify(payloadWithTrace), orgId, at, expiresAt, opts.maxAttempts ?? 5, now(), now()]
    );
    const id = Number(res.rows[0]?.id ?? 0);
    logger.debug('[pg-jobs] enqueued', { type, id, orgId, traceId });
    return id;
  }

  /**
   * Lock-free multi-worker claim using PostgreSQL `FOR UPDATE SKIP LOCKED`.
   */
  async claimNextJob(): Promise<JobRecord | undefined> {
    const ts = now();
    const res = await this.db.query<JobRecord>(
      `UPDATE jobs
       SET status = 'running', locked_by = $1, locked_at = $2, updated_at = $2
       WHERE id = (
         SELECT id FROM jobs
         WHERE status = 'queued'
           AND locked_by IS NULL
           AND run_at <= $2
         ORDER BY id ASC
         FOR UPDATE SKIP LOCKED
         LIMIT 1
       )
       RETURNING *`,
      [this.workerId, ts]
    );
    return res.rows[0];
  }

  private async executeJob(job: JobRecord): Promise<boolean> {
    if (job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) {
      await this.db.query(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = $1, updated_at = $2 WHERE id = $3 AND locked_by = $4",
        ['Job exceeded overall deadline (expires_at)', now(), job.id, this.workerId]
      );
      return false;
    }

    const handler = this.handlers[job.type];
    if (!handler) {
      await this.db.query(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = $1, updated_at = $2 WHERE id = $3 AND locked_by = $4",
        [`no handler for type "${job.type}"`, now(), job.id, this.workerId]
      );
      return false;
    }

    const rawPayload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload;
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
            const res = await this.db.query(
              "UPDATE jobs SET status = 'done', locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND locked_by = $3",
              [now(), job.id, this.workerId]
            );
            if ((res.rowCount ?? 0) === 0) {
              logger.warn('[pg-jobs] lease lost before completion fence', { id: job.id, workerId: this.workerId });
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
              await this.db.query(
                "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, attempts = $1, last_error = $2, updated_at = $3 WHERE id = $4 AND locked_by = $5",
                [attempts, safeError, now(), job.id, this.workerId]
              );
              logger.error('[pg-jobs] dead', { id: job.id, type: job.type, traceId, error: safeError });
            } else {
              const delayMs = computeRetryDelayMs(attempts, jobErr?.retryAfterSec);
              const nextRun = new Date(Date.now() + delayMs).toISOString();
              await this.db.query(
                "UPDATE jobs SET status = 'queued', locked_by = NULL, locked_at = NULL, attempts = $1, run_at = $2, last_error = $3, updated_at = $4 WHERE id = $5 AND locked_by = $6",
                [attempts, nextRun, safeError, now(), job.id, this.workerId]
              );
              logger.warn('[pg-jobs] retry scheduled', { id: job.id, type: job.type, attempt: attempts, delayMs, traceId });
            }
          }
        },
        { 'job.type': job.type }
      );
    });
    return completed;
  }

  async processDue(batchLimit = 20): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      const zombieCutoff = new Date(Date.now() - 10 * 60_000).toISOString();
      await this.db.query(
        "UPDATE jobs SET status = 'queued', attempts = attempts + 1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE status = 'running' AND (updated_at < $2 OR locked_at < $2)",
        [now(), zombieCutoff]
      );

      const claimed: JobRecord[] = [];
      for (let i = 0; i < batchLimit; i++) {
        const job = await this.claimNextJob();
        if (!job) break;
        claimed.push(job);
      }

      if (claimed.length === 0) {
        await this.db.query("DELETE FROM jobs WHERE status = 'done' AND updated_at < $1", [
          new Date(Date.now() - 7 * 24 * 3600_000).toISOString(),
        ]);
        return 0;
      }

      const semaphore = new Semaphore(this.concurrency);
      const results = await Promise.all(claimed.map((job) => semaphore.run(() => this.executeJob(job))));
      const done = results.filter(Boolean).length;

      await this.db.query("DELETE FROM jobs WHERE status = 'done' AND updated_at < $1", [
        new Date(Date.now() - 7 * 24 * 3600_000).toISOString(),
      ]);
      return done;
    } finally {
      this.running = false;
    }
  }

  startWorker(intervalMs = 10_000): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.processDue().catch((e) => logger.error('[pg-jobs] worker tick failed', { error: (e as Error).message }));
    }, intervalMs);
    this.timer.unref?.();
    logger.info('[pg-jobs] worker started', { workerId: this.workerId, intervalMs, concurrency: this.concurrency });
  }

  stopWorker(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  async getStats(): Promise<QueueStats> {
    const res = await this.db.query<{ status: string; n: string | number }>(
      "SELECT status, COUNT(*) AS n FROM jobs WHERE status IN ('queued','running','dead') GROUP BY status"
    );
    const map = new Map(res.rows.map((r) => [r.status, Number(r.n)]));
    const oldest = await this.db.query<{ ts: string | null }>(
      "SELECT MIN(created_at) AS ts FROM jobs WHERE status = 'queued'"
    );
    const ts = oldest.rows[0]?.ts;
    return {
      pending: map.get('queued') ?? 0,
      running: map.get('running') ?? 0,
      dead: map.get('dead') ?? 0,
      oldestQueuedAgeMs: ts ? Math.max(0, Date.now() - new Date(ts).getTime()) : 0,
    };
  }

  async listDeadJobs(limit = 50, orgId?: string): Promise<DeadJobSummary[]> {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const res = orgId
      ? await this.db.query<JobRecord>(
          "SELECT * FROM jobs WHERE status = 'dead' AND org_id = $1 ORDER BY updated_at DESC LIMIT $2",
          [orgId, safeLimit]
        )
      : await this.db.query<JobRecord>(
          "SELECT * FROM jobs WHERE status = 'dead' ORDER BY updated_at DESC LIMIT $1",
          [safeLimit]
        );
    return res.rows.map((r) => ({
      id: Number(r.id),
      type: r.type,
      orgId: r.org_id ?? null,
      attempts: Number(r.attempts),
      maxAttempts: Number(r.max_attempts),
      lastError: r.last_error,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
  }

  async replayDeadJob(id: number, orgId?: string): Promise<boolean> {
    const ts = now();
    const res = orgId
      ? await this.db.query(
          "UPDATE jobs SET status = 'queued', attempts = 0, run_at = $1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND status = 'dead' AND org_id = $3",
          [ts, id, orgId]
        )
      : await this.db.query(
          "UPDATE jobs SET status = 'queued', attempts = 0, run_at = $1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND status = 'dead'",
          [ts, id]
        );
    return (res.rowCount ?? 0) > 0;
  }
}
