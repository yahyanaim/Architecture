import crypto from 'crypto';
import { IOutboxRepository } from '../../domain/interfaces/IOutboxRepository';
import { OutboxEvent } from '../../domain/entities/OutboxEvent';
import { logger, runWithTraceContext } from '../observability';
import { startSpan } from '../telemetry';

export type OutboxHandler = (event: OutboxEvent) => Promise<void>;

export class OutboxRelay {
  private timer: NodeJS.Timeout | null = null;
  private running = false;
  private handlers = new Map<string, OutboxHandler[]>();
  readonly workerId: string;

  constructor(
    private readonly outboxRepository: IOutboxRepository,
    private readonly pollIntervalMs = 5000,
    workerId?: string
  ) {
    this.workerId = workerId ?? `outbox-${process.pid}-${crypto.randomUUID().slice(0, 8)}`;
  }

  subscribe(eventType: string, handler: OutboxHandler): void {
    const list = this.handlers.get(eventType) || [];
    list.push(handler);
    this.handlers.set(eventType, list);
  }

  async processPending(limit = 20): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    let processed = 0;

    try {
      // Reclaim crashed relay workers stuck in 'processing' for > 10 minutes (§6.4)
      if (this.outboxRepository.reclaimStaleProcessing) {
        const staleBefore = new Date(Date.now() - 10 * 60_000).toISOString();
        const reclaimed = await this.outboxRepository.reclaimStaleProcessing(staleBefore).catch(() => 0);
        if (reclaimed > 0) {
          logger.warn('[outbox] reclaimed stale processing events', { count: reclaimed });
        }
      }

      const pending = await this.outboxRepository.fetchPending(limit);
      for (const event of pending) {
        const acquired = await this.outboxRepository.markProcessing(event.id, this.workerId);
        if (!acquired) continue;

        const traceId =
          typeof event.payload?._traceId === 'string' && event.payload._traceId
            ? event.payload._traceId
            : `outbox-${event.id}`;

        await runWithTraceContext({ traceId, requestId: traceId }, async () => {
          await startSpan(
            `outbox.dispatch.${event.eventType}`,
            async (span) => {
              span.setAttribute('outbox.id', event.id);
              span.setAttribute('outbox.event_type', event.eventType);
              try {
                const listeners: OutboxHandler[] = [];
                for (const [pattern, handlers] of this.handlers.entries()) {
                  if (
                    pattern === '*' ||
                    pattern === event.eventType ||
                    (pattern.endsWith('.*') && event.eventType.startsWith(pattern.slice(0, -1)))
                  ) {
                    listeners.push(...handlers);
                  }
                }
                for (const handler of listeners) {
                  await handler(event);
                }
                await this.outboxRepository.markPublished(event.id);
                processed++;
              } catch (err: any) {
                const nextRetryAttempt = event.retryCount + 1;
                const baseDelayMs = Math.min(2 ** nextRetryAttempt * 2000, 15 * 60_000);
                const jitteredDelayMs = Math.round(baseDelayMs * (0.5 + Math.random()));
                const nextAttemptAt = new Date(Date.now() + jitteredDelayMs);
                logger.error('[outbox] dispatch failed', {
                  id: event.id,
                  eventType: event.eventType,
                  retryCount: nextRetryAttempt,
                  nextAttemptAt: nextAttemptAt.toISOString(),
                  error: err.message,
                });
                await this.outboxRepository.markFailed(event.id, err.message ?? 'Unknown error', 5, nextAttemptAt);
              }
            },
            { 'outbox.event_type': event.eventType }
          );
        });
      }

      // Periodically prune published outbox rows older than 7 days (§6.4)
      if (this.outboxRepository.prunePublished) {
        const cutoff = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();
        await this.outboxRepository.prunePublished(cutoff).catch(() => {});
      }
    } finally {
      this.running = false;
    }

    return processed;
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      this.processPending().catch((err) =>
        logger.error('[outbox] loop error', { error: err.message })
      );
    }, this.pollIntervalMs);
    this.timer.unref();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
