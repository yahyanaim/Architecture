import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app, setDraining } from './app';
import { db } from './infrastructure/database';
import { migrate } from './infrastructure/db/migrate';
import { SqliteUnitOfWork, isRetryableDbError } from './infrastructure/db/unitOfWork';
import { SqliteOutboxRepository } from './infrastructure/repositories/SqliteOutboxRepository';
import { OutboxRelay } from './infrastructure/outbox/OutboxRelay';
import { OutboxEvent } from './domain/entities/OutboxEvent';
import { SqliteIdempotencyStore } from './infrastructure/repositories/SqliteIdempotencyStore';
import { JobQueue, RetryableJobError } from './infrastructure/queue';
import { PgJobQueue } from './infrastructure/pgQueue';
import type { PostgresExecutor } from './infrastructure/pg';
import { QueueBackpressureError } from './domain/interfaces/IJobQueue';
import { CircuitBreaker, CircuitOpenError, Semaphore } from './infrastructure/resilience/CircuitBreaker';
import { InMemoryCache } from './infrastructure/cache';
import { tenantCacheKey } from './domain/interfaces/ICache';
import {
  parseTraceparent,
  formatTraceparent,
  startSpan,
  generateTraceId,
  generateSpanId,
} from './infrastructure/telemetry';
import { formatPrometheusMetrics } from './infrastructure/observability';
import { BillingService } from './domain/services/BillingService';
import { SqliteBillingRepository } from './infrastructure/repositories/SqliteBillingRepository';
import { Organization } from './domain/entities/Organization';
import { Subscription } from './domain/entities/Subscription';

describe('System Design Resilience & Verification Suite (PDF §1–§8.2)', () => {
  beforeAll(() => {
    migrate(db);
  });

  beforeEach(() => {
    setDraining(false);
  });

  // --- §2.4 & §3.4: ACID UnitOfWork & Deadlock Detection ---
  describe('ACID Transactions (UnitOfWork) & Deadlock Retry (§2.4, §3.4)', () => {
    it('rolls back all earlier writes atomically when a later step fails', async () => {
      const uow = new SqliteUnitOfWork(db);
      const outbox = new SqliteOutboxRepository();
      const orgId = `org-uow-${Date.now()}`;
      const ev = OutboxEvent.create('billing', orgId, 'billing.test.rollback', { orgId });

      await expect(
        uow.run(async () => {
          await outbox.save(ev);
          throw new Error('simulated mid-transaction crash');
        })
      ).rejects.toThrow('simulated mid-transaction crash');

      const row = db.prepare('SELECT * FROM outbox_events WHERE id = ?').get(ev.id);
      expect(row).toBeUndefined();
    });

    it('detects PostgreSQL 40P01/40001 and SQLite SQLITE_BUSY as retryable', () => {
      expect(isRetryableDbError({ code: '40P01' })).toBe(true);
      expect(isRetryableDbError({ code: '40001' })).toBe(true);
      expect(isRetryableDbError({ code: 'SQLITE_BUSY' })).toBe(true);
      expect(isRetryableDbError({ code: '23505' })).toBe(false);
    });
  });

  // --- §6.4: Transactional Outbox Atomicity & Stale-Lock Reclamation ---
  describe('Transactional Outbox & Stale Lease Reclamation (§6.4)', () => {
    it('BillingService.completeCheckout commits subscription, org plan, and outbox event atomically', async () => {
      const uow = new SqliteUnitOfWork(db);
      const outbox = new SqliteOutboxRepository();
      const billingRepo = new SqliteBillingRepository();
      const orgId = `org-outbox-${Date.now()}`;

      await billingRepo.save(new Organization(orgId, 'Outbox Co', `slug-${orgId}`, 'free', 'active', new Date()));
      await billingRepo.save(new Subscription(orgId, 'free', 'active', 'manual', '', null, new Date(), new Date()));

      const svc = new BillingService(billingRepo, billingRepo, uow, outbox);
      await svc.completeCheckout({
        orgId,
        plan: 'pro',
        subscriptionId: `sub_${orgId}`,
        customerId: `cus_${orgId}`,
        seats: 10,
      });

      const sub = await billingRepo.findByOrgId(orgId);
      const org = await billingRepo.findById(orgId);
      expect(sub?.plan).toBe('pro');
      expect(org?.plan).toBe('pro');

      const outboxRow = db
        .prepare("SELECT * FROM outbox_events WHERE aggregate_id = ? AND event_type = 'billing.checkout.completed'")
        .get(orgId) as any;
      expect(outboxRow).toBeDefined();
      expect(outboxRow.status).toBe('pending');
    });

    it('reclaims crashed processing outbox rows older than lease cutoff', async () => {
      const outbox = new SqliteOutboxRepository();
      const ev = OutboxEvent.create('user', `u-${Date.now()}`, 'user.created', { orgId: 'o1' });
      await outbox.save(ev);
      const claimed = await outbox.markProcessing(ev.id, 'dead-worker');
      expect(claimed).toBe(true);

      // Simulate crashed worker 20 minutes ago
      const oldTs = new Date(Date.now() - 20 * 60_000).toISOString();
      db.prepare('UPDATE outbox_events SET locked_at = ? WHERE id = ?').run(oldTs, ev.id);

      const relay = new OutboxRelay(outbox);
      let delivered = 0;
      relay.subscribe('user.created', async () => {
        delivered += 1;
      });

      const count = await relay.processPending(20);
      expect(count).toBeGreaterThanOrEqual(1);
      expect(delivered).toBe(1);
    });
  });

  // --- §3.6: Distributed Atomic Idempotency ---
  describe('Distributed Atomic Idempotency Reservation (§3.6)', () => {
    it('allows exactly one concurrent reservation and rejects overlapping duplicates as in_progress', async () => {
      const store = new SqliteIdempotencyStore();
      const key = `u:user1:o:org1:idem-race-${Date.now()}`;
      const base = {
        key,
        orgId: 'org1',
        userId: 'user1',
        requestPath: '/api/v1/billing/checkout',
        requestHash: 'abc123',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
      };

      const [r1, r2] = await Promise.all([store.tryReserve(base), store.tryReserve(base)]);
      const outcomes = [r1.outcome, r2.outcome].sort();
      expect(outcomes).toEqual(['acquired', 'existing']);

      const existing = r1.outcome === 'existing' ? r1.record : (r2 as any).record;
      expect(existing.status).toBe('in_progress');

      await store.release(key);
      const afterRelease = await store.get(key);
      expect(afterRelease).toBeNull();
    });
  });

  // --- §4.1–§4.4 & §3.3: Queue Backpressure, Non-Retryable 4xx, DLQ Replay & PgJobQueue ---
  describe('JobQueue Backpressure, DLQ Replay, Fencing & PgJobQueue (§4.1–§4.4)', () => {
    const noopMailer = { send: async () => {} };

    it('rejects enqueues with 503 global backpressure and 429 per-org fairness cap', async () => {
      db.prepare("DELETE FROM jobs WHERE status IN ('queued','running')").run();
      const bounded = new JobQueue(noopMailer, {}, 'bp-worker', { maxDepth: 3, maxOrgDepth: 2 });

      await bounded.enqueue('email.send', { to: 'a@b.com', subject: '1', text: '1' }, { orgId: 'org-a' });
      await bounded.enqueue('email.send', { to: 'a@b.com', subject: '2', text: '2' }, { orgId: 'org-a' });

      // 3rd job for same org hits per-org cap -> 429
      await expect(
        bounded.enqueue('email.send', { to: 'a@b.com', subject: '3', text: '3' }, { orgId: 'org-a' })
      ).rejects.toMatchObject({ statusCode: 429, name: 'QueueBackpressureError' });

      // Another org can still enqueue up to global cap (3)
      await bounded.enqueue('email.send', { to: 'c@d.com', subject: '4', text: '4' }, { orgId: 'org-b' });

      // 4th total job hits global cap -> 503
      await expect(
        bounded.enqueue('email.send', { to: 'e@f.com', subject: '5', text: '5' }, { orgId: 'org-c' })
      ).rejects.toBeInstanceOf(QueueBackpressureError);

      db.prepare("DELETE FROM jobs WHERE status IN ('queued','running')").run();
    });

    it('parks non-retryable 4xx directly into DLQ with PII-redacted error and supports controlled replay', async () => {
      db.prepare("DELETE FROM jobs WHERE type = 'test.dlq'").run();
      let shouldFail = true;
      const q = new JobQueue(noopMailer, {}, 'dlq-worker');
      q.register('test.dlq', async () => {
        if (shouldFail) {
          const err = new Error('HTTP 400 invalid recipient secret.user@acme.com') as RetryableJobError;
          err.nonRetryable = true;
          throw err;
        }
      });

      const id = await q.enqueue('test.dlq', { orgId: 'org-dlq' }, { orgId: 'org-dlq', maxAttempts: 5 });
      await q.processDue(10);

      const dead = q.listDeadJobs(10, 'org-dlq');
      const found = dead.find((j) => j.id === id);
      expect(found).toBeDefined();
      expect(found?.attempts).toBe(1); // skipped remaining retries
      expect(found?.lastError).not.toContain('secret.user@acme.com'); // PII redacted

      shouldFail = false;
      expect(q.replayDeadJob(id, 'org-dlq')).toBe(true);
      const completed = await q.processDue(10);
      expect(completed).toBeGreaterThanOrEqual(1);
    });

    it('PgJobQueue claims jobs using FOR UPDATE SKIP LOCKED and ownership-fenced completion', async () => {
      const queries: string[] = [];
      const mockPg: PostgresExecutor = {
        async query<R = any>(text: string) {
          queries.push(text);
          if (text.includes('FOR UPDATE SKIP LOCKED')) {
            return {
              rows: [
                {
                  id: 42,
                  type: 'email.send',
                  payload: JSON.stringify({ to: 'x@y.com', subject: 'hi', text: 'ok' }),
                  status: 'running',
                  run_at: new Date().toISOString(),
                  attempts: 0,
                  max_attempts: 5,
                  last_error: null,
                  locked_by: 'pg-test-worker',
                  locked_at: new Date().toISOString(),
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                },
              ] as unknown as R[],
              rowCount: 1,
            };
          }
          return { rows: [] as R[], rowCount: 1 };
        },
      };

      const pgQ = new PgJobQueue(noopMailer, {}, 'pg-test-worker', mockPg);
      const done = await pgQ.processDue(1);
      expect(done).toBe(1);
      expect(queries.some((q) => q.includes('FOR UPDATE SKIP LOCKED'))).toBe(true);
      expect(queries.some((q) => q.includes("SET status = 'done'") && q.includes('locked_by = $3'))).toBe(true);
    });
  });

  // --- §5.1 & §3.1: Circuit Breaker & Bounded Semaphore ---
  describe('Circuit Breaker & Bounded Concurrency Semaphore (§5.1, §3.1)', () => {
    it('transitions closed -> open -> half-open -> closed cleanly', async () => {
      const cb = new CircuitBreaker('test-provider', { failureThreshold: 2, resetTimeoutMs: 60 });

      await expect(cb.execute(async () => { throw new Error('timeout 1'); })).rejects.toThrow();
      expect(cb.getState()).toBe('closed');

      await expect(cb.execute(async () => { throw new Error('timeout 2'); })).rejects.toThrow();
      expect(cb.getState()).toBe('open');

      // Fast-fail without calling fn
      let invoked = false;
      await expect(
        cb.execute(async () => {
          invoked = true;
          return 'ok';
        })
      ).rejects.toBeInstanceOf(CircuitOpenError);
      expect(invoked).toBe(false);

      // Wait cooldown -> half-open -> probe succeeds -> closed
      await new Promise((r) => setTimeout(r, 75));
      expect(cb.getState()).toBe('half-open');
      const res = await cb.execute(async () => 'recovered');
      expect(res).toBe('recovered');
      expect(cb.getState()).toBe('closed');
    });

    it('bounds concurrent executions with Semaphore', async () => {
      const sem = new Semaphore(2);
      let active = 0;
      let peak = 0;
      await Promise.all(
        Array.from({ length: 6 }, () =>
          sem.run(async () => {
            active += 1;
            peak = Math.max(peak, active);
            await new Promise((r) => setTimeout(r, 15));
            active -= 1;
          })
        )
      );
      expect(peak).toBeLessThanOrEqual(2);
    });
  });

  // --- §2.1 & §2.2: Tenant-Safe Cache-Aside & Stampede Coalescing ---
  describe('Cache-Aside, Singleflight Coalescing & Invalidation (§2.1, §2.2)', () => {
    it('coalesces concurrent misses and isolates/invalidates per tenant prefix', async () => {
      const cache = new InMemoryCache();
      let loaderCalls = 0;
      const keyA = tenantCacheKey('org-1', 'catalog', 'featured');
      const keyB = tenantCacheKey('org-2', 'catalog', 'featured');

      const results = await Promise.all(
        Array.from({ length: 8 }, () =>
          cache.getOrSet(keyA, 60, async () => {
            loaderCalls += 1;
            await new Promise((r) => setTimeout(r, 15));
            return { org: 'org-1', items: [1, 2, 3] };
          })
        )
      );

      expect(loaderCalls).toBe(1);
      expect(results[0]?.org).toBe('org-1');

      await cache.set(keyB, { org: 'org-2', items: [9] }, 60);
      await cache.invalidatePrefix('v1:org:org-1:');

      expect(await cache.get(keyA)).toBeNull();
      expect(await cache.get<{ org: string }>(keyB)).toEqual({ org: 'org-2', items: [9] });
    });
  });

  // --- §1.1, §7.1 & §7.2: Draining Probe, W3C Tracing & Prometheus Exposition ---
  describe('Graceful Draining, W3C Tracing & Prometheus Metrics (§1.1, §7.1, §7.2)', () => {
    it('returns 503 on /api/v1/health/ready while draining and echoes valid W3C traceparent', async () => {
      const traceId = generateTraceId();
      const parentSpanId = generateSpanId();
      const incomingTp = formatTraceparent(traceId, parentSpanId, true);

      const liveRes = await request(app).get('/api/v1/health/ready').set('traceparent', incomingTp);
      expect(liveRes.status).toBe(200);
      const outTp = parseTraceparent(liveRes.headers['traceparent']);
      expect(outTp?.traceId).toBe(traceId);
      expect(outTp?.parentSpanId).not.toBe(parentSpanId); // child span created

      setDraining(true);
      try {
        const drainRes = await request(app).get('/api/v1/health/ready');
        expect(drainRes.status).toBe(503);
        expect(drainRes.body.status).toBe('draining');
      } finally {
        setDraining(false);
      }
    });

    it('links parent-child spans with valid hyphen-free hex IDs and formats Prometheus text', async () => {
      let parentId = '';
      let childParentId: string | undefined;
      let childTraceId = '';

      await startSpan('http.root', async (root) => {
        parentId = root.spanId;
        await startSpan('db.child', async (child) => {
          childParentId = child.parentSpanId;
          childTraceId = child.traceId;
        });
      });

      expect(parentId).toMatch(/^[0-9a-f]{16}$/);
      expect(childTraceId).toMatch(/^[0-9a-f]{32}$/);
      expect(childParentId).toBe(parentId);

      const prom = formatPrometheusMetrics(
        { 'GET /api/v1/users': { count: 10, errors: 1, avgMs: 12, p50Ms: 10, p95Ms: 25, p99Ms: 40 } },
        { queue: { pending: 3, running: 1, dead: 0, oldestQueuedAgeMs: 500 } }
      );
      expect(prom).toContain('http_requests_total{route="GET /api/v1/users"} 10');
      expect(prom).toContain('http_request_duration_ms_p95{route="GET /api/v1/users"} 25');
      expect(prom).toContain('job_queue_oldest_queued_age_ms 500');
    });
  });
});
