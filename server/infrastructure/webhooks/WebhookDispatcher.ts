import crypto from 'crypto';
import { IWebhookRepository } from '../../domain/interfaces/IWebhookRepository';
import { WebhookEndpoint } from '../../domain/entities/WebhookEndpoint';
import { WebhookDelivery } from '../../domain/entities/WebhookDelivery';
import { OutboxRelay } from '../outbox/OutboxRelay';
import { OutboxEvent } from '../../domain/entities/OutboxEvent';
import { JobHandler, RetryableJobError } from '../queue';
import { IJobQueue } from '../../domain/interfaces/IJobQueue';
import { logger } from '../observability';
import { startSpan } from '../telemetry';
import { assertSafeWebhookUrl } from '../security/ssrfGuard';
import { OUTBOUND_HTTP_TIMEOUT_MS } from '../../config/index';
import { getOrCreateCircuitBreaker } from '../resilience/CircuitBreaker';

export interface QueueWithRegister extends IJobQueue {
  register(type: string, handler: JobHandler): void;
}

export interface WebhookJobPayload {
  deliveryId: string;
  endpointId: string;
  orgId: string;
  eventType: string;
  payload: Record<string, unknown>;
  secret?: string;
  url: string;
}

export function signWebhookPayload(
  payload: Record<string, unknown>,
  secret: string,
  timestamp: number = Math.floor(Date.now() / 1000)
): { timestamp: number; signature: string; header: string } {
  const payloadString = JSON.stringify(payload);
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${payloadString}`)
    .digest('hex');
  return {
    timestamp,
    signature,
    header: `t=${timestamp},v1=${signature}`,
  };
}

export class WebhookDispatcher {
  constructor(
    private readonly webhookRepository: IWebhookRepository,
    private readonly jobQueue: QueueWithRegister
  ) {}

  async deliver(job: WebhookJobPayload): Promise<void> {
    // Re-validate URL at delivery time to defend against DNS rebinding / SSRF
    await assertSafeWebhookUrl(job.url);

    // Resolve signing secret from repository at delivery time (avoids persisting secrets in jobs table)
    let signingSecret = job.secret;
    if (!signingSecret) {
      const endpoint = await this.webhookRepository.findEndpointById(job.endpointId, job.orgId);
      if (!endpoint) {
        const missingErr = new Error('Webhook endpoint no longer exists') as RetryableJobError;
        missingErr.nonRetryable = true;
        throw missingErr;
      }
      signingSecret = endpoint.secret;
    }

    const { timestamp, header: sigHeader } = signWebhookPayload(job.payload, signingSecret);
    const bodyString = JSON.stringify(job.payload);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'CleanArchitecture-Webhooks/1.0',
      'X-Webhook-Event': job.eventType,
      'X-Webhook-Delivery': job.deliveryId,
      'X-Webhook-Timestamp': String(timestamp),
      'X-Webhook-Signature': sigHeader,
    };

    const circuit = getOrCreateCircuitBreaker(`webhook:${job.endpointId}`, {
      failureThreshold: 5,
      resetTimeoutMs: 60_000,
      isFailure: (err) => !(err as RetryableJobError)?.nonRetryable,
    });

    const start = Date.now();
    await startSpan(
      'http.webhook.deliver',
      async (span) => {
        span.setAttribute('webhook.endpoint_id', job.endpointId);
        span.setAttribute('webhook.event_type', job.eventType);
        try {
          await circuit.execute(async () => {
            const res = await fetch(job.url, {
              method: 'POST',
              headers,
              body: bodyString,
              redirect: 'error',
              signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS),
            });

            const durationMs = Date.now() - start;
            const text = await res.text().catch(() => '');
            span.setAttribute('http.status_code', res.status);

            if (res.ok) {
              await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
                status: 'success',
                responseStatus: res.status,
                responseBody: text.slice(0, 2048),
                durationMs,
                deliveredAt: new Date(),
              });
              logger.info('[webhook] delivered successfully', {
                deliveryId: job.deliveryId,
                endpointId: job.endpointId,
                status: res.status,
                durationMs,
              });
            } else {
              const errorMsg = `HTTP ${res.status} ${res.statusText || 'Error'}`;
              await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
                status: 'failed',
                responseStatus: res.status,
                responseBody: text.slice(0, 2048),
                durationMs,
                error: errorMsg,
              });
              logger.warn('[webhook] delivery responded with non-2xx', {
                deliveryId: job.deliveryId,
                status: res.status,
                durationMs,
              });
              const err = new Error(errorMsg) as RetryableJobError;
              // Respect Retry-After header (§4.2)
              const retryAfterRaw = res.headers?.get?.('retry-after');
              if (retryAfterRaw) {
                const sec = parseInt(retryAfterRaw, 10);
                if (Number.isFinite(sec) && sec > 0) err.retryAfterSec = sec;
              }
              // Skip retries for permanent 4xx errors (except 408 timeout / 429 rate-limit)
              if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
                err.nonRetryable = true;
              }
              throw err;
            }
          });
        } catch (err: any) {
          const durationMs = Date.now() - start;
          await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
            status: 'failed',
            durationMs,
            error: err.message ?? 'Network error',
          });
          logger.error('[webhook] delivery network/timeout error', {
            deliveryId: job.deliveryId,
            error: err.message,
            durationMs,
          });
          throw err;
        }
      },
      { 'peer.service': 'customer-webhook' }
    );
  }

  async testPing(endpoint: WebhookEndpoint): Promise<{
    success: boolean;
    statusCode: number | null;
    durationMs: number;
    error: string | null;
    signature: string;
    deliveryId: string;
  }> {
    const pingPayload: Record<string, unknown> = {
      event: 'ping',
      timestamp: new Date().toISOString(),
      endpointId: endpoint.id,
      orgId: endpoint.orgId,
      message: 'Test ping from Clean Architecture webhook system',
    };

    const delivery = WebhookDelivery.create(
      endpoint.id,
      endpoint.orgId,
      'ping',
      pingPayload
    );

    const { timestamp, signature, header: sigHeader } = signWebhookPayload(
      pingPayload,
      endpoint.secret
    );

    delivery.requestHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'CleanArchitecture-Webhooks/1.0',
      'X-Webhook-Event': 'ping',
      'X-Webhook-Delivery': delivery.id,
      'X-Webhook-Timestamp': String(timestamp),
      'X-Webhook-Signature': sigHeader,
    };

    await this.webhookRepository.saveDelivery(delivery);

    // Re-validate endpoint URL against SSRF before sending test ping
    await assertSafeWebhookUrl(endpoint.url);

    const start = Date.now();
    try {
      const res = await fetch(endpoint.url, {
        method: 'POST',
        headers: delivery.requestHeaders,
        body: JSON.stringify(pingPayload),
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });

      const durationMs = Date.now() - start;
      const text = await res.text().catch(() => '');

      if (res.ok) {
        await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
          status: 'success',
          responseStatus: res.status,
          responseBody: text.slice(0, 2048),
          durationMs,
          deliveredAt: new Date(),
        });
        return {
          success: true,
          statusCode: res.status,
          durationMs,
          error: null,
          signature,
          deliveryId: delivery.id,
        };
      } else {
        const errorMsg = `HTTP ${res.status} ${res.statusText || 'Error'}`;
        await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
          status: 'failed',
          responseStatus: res.status,
          responseBody: text.slice(0, 2048),
          durationMs,
          error: errorMsg,
        });
        return {
          success: false,
          statusCode: res.status,
          durationMs,
          error: errorMsg,
          signature,
          deliveryId: delivery.id,
        };
      }
    } catch (err: any) {
      const durationMs = Date.now() - start;
      const errorMsg = err.message || 'Connection failed';
      await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
        status: 'failed',
        durationMs,
        error: errorMsg,
      });
      return {
        success: false,
        statusCode: null,
        durationMs,
        error: errorMsg,
        signature,
        deliveryId: delivery.id,
      };
    }
  }

  async handleOutboxEvent(event: OutboxEvent): Promise<void> {
    const orgId =
      (event.payload.orgId as string) ||
      (event.aggregateType === 'org' || event.aggregateType === 'workspace'
        ? event.aggregateId
        : null);

    if (!orgId) return;

    const endpoints = await this.webhookRepository.listActiveEndpointsForEvent(
      orgId,
      event.eventType
    );

    for (const ep of endpoints) {
      const delivery = WebhookDelivery.create(
        ep.id,
        orgId,
        event.eventType,
        event.payload,
        {},
        event.id
      );

      try {
        await this.webhookRepository.saveDelivery(delivery);
      } catch (err: any) {
        // Deduplicate at-least-once Outbox redeliveries via unique index (endpoint_id, event_id) (§6.4)
        const msg = String(err?.message || '').toLowerCase();
        if (err?.code === '23505' || err?.code === 'SQLITE_CONSTRAINT_UNIQUE' || msg.includes('unique constraint')) {
          logger.debug('[webhook] skipping duplicate outbox event delivery', {
            endpointId: ep.id,
            eventId: event.id,
          });
          continue;
        }
        throw err;
      }

      await this.jobQueue.enqueue(
        'webhook.deliver',
        {
          deliveryId: delivery.id,
          endpointId: ep.id,
          orgId,
          eventType: event.eventType,
          payload: event.payload,
          url: ep.url,
        },
        { maxAttempts: 10, orgId, deadlineMs: 24 * 60 * 60_000 }
      );
    }
  }

  registerWithSystem(outboxRelay: OutboxRelay): void {
    // 1. Register queue handler on JobQueue for 'webhook.deliver'
    this.jobQueue.register('webhook.deliver', async (payload: WebhookJobPayload) => {
      await this.deliver(payload);
    });

    // 2. Subscribe outbox relay to domain events
    const handler = async (event: OutboxEvent) => {
      await this.handleOutboxEvent(event);
    };

    outboxRelay.subscribe('user.*', handler);
    outboxRelay.subscribe('org.*', handler);
    outboxRelay.subscribe('workspace.*', handler);
    outboxRelay.subscribe('billing.*', handler);
    outboxRelay.subscribe('api_key.*', handler);
  }
}
