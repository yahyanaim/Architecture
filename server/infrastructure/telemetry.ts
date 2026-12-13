import crypto from 'crypto';
import { getTraceContext, runWithTraceContext, logger } from './observability';
import { OTEL_EXPORTER_OTLP_ENDPOINT, OTEL_TRACE_SAMPLE_RATE } from '../config/index';

// ============================================================================
// OpenTelemetry-Compatible Distributed Tracing (System Design §7.2).
//
// - Generates valid W3C / OTLP lowercase hex IDs (32-hex traceId, 16-hex spanId).
// - Preserves parent-child `parentSpanId` linkage across nested spans & async queues.
// - Supports W3C `traceparent` parsing & formatting (`00-<traceId>-<spanId>-01`).
// - Respects `OTEL_TRACE_SAMPLE_RATE` and bounds OTLP exports with AbortSignal.timeout.
// ============================================================================

export interface SpanContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  traceFlags?: number;
}

const HEX_32 = /^[0-9a-f]{32}$/;
const HEX_16 = /^[0-9a-f]{16}$/;

export function generateTraceId(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function generateSpanId(): string {
  return crypto.randomBytes(8).toString('hex');
}

export function normalizeHexTraceId(raw?: string): string {
  if (!raw) return generateTraceId();
  const stripped = raw.toLowerCase().replace(/-/g, '');
  if (HEX_32.test(stripped)) return stripped;
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
}

/** Parses a W3C `traceparent` header (`00-<32hex>-<16hex>-<2hex>`). */
export function parseTraceparent(header?: string): { traceId: string; parentSpanId: string; sampled: boolean } | null {
  if (!header) return null;
  const parts = header.trim().toLowerCase().split('-');
  if (parts.length !== 4) return null;
  const [version, traceId, parentSpanId, flags] = parts;
  if (version !== '00' || !HEX_32.test(traceId!) || !HEX_16.test(parentSpanId!)) return null;
  if (traceId === '00000000000000000000000000000000' || parentSpanId === '0000000000000000') return null;
  const sampled = (parseInt(flags || '01', 16) & 0x01) === 1;
  return { traceId: traceId!, parentSpanId: parentSpanId!, sampled };
}

export function formatTraceparent(traceId: string, spanId: string, sampled = true): string {
  return `00-${normalizeHexTraceId(traceId)}-${HEX_16.test(spanId) ? spanId : generateSpanId()}-${sampled ? '01' : '00'}`;
}

export class Span {
  readonly spanId: string;
  readonly traceId: string;
  readonly parentSpanId?: string;
  readonly startTime: number;
  private endTime?: number;
  private attributes: Record<string, unknown>;
  private status: { code: 'ok' | 'error'; message?: string } = { code: 'ok' };

  constructor(
    readonly name: string,
    traceId?: string,
    initialAttributes: Record<string, unknown> = {},
    parentSpanId?: string
  ) {
    this.spanId = generateSpanId();
    this.traceId = normalizeHexTraceId(traceId || getTraceContext()?.traceId);
    this.parentSpanId = parentSpanId || (getTraceContext()?.spanId as string | undefined);
    this.startTime = Date.now();
    this.attributes = { ...initialAttributes };
  }

  setAttribute(key: string, value: unknown): this {
    this.attributes[key] = value;
    return this;
  }

  setAttributes(attrs: Record<string, unknown>): this {
    Object.assign(this.attributes, attrs);
    return this;
  }

  setStatus(code: 'ok' | 'error', message?: string): this {
    this.status = { code, message };
    return this;
  }

  recordException(err: Error): this {
    this.status = { code: 'error', message: err.message };
    this.attributes['error.name'] = err.name;
    this.attributes['error.message'] = err.message;
    this.attributes['error.stack'] = err.stack;
    return this;
  }

  end(): void {
    if (this.endTime) return;
    this.endTime = Date.now();
    const durationMs = this.endTime - this.startTime;

    if (this.status.code === 'error') {
      logger.warn(`[otel:span] ${this.name} failed`, {
        traceId: this.traceId,
        spanId: this.spanId,
        parentSpanId: this.parentSpanId,
        durationMs,
        status: this.status,
        ...this.attributes,
      });
    } else {
      logger.debug(`[otel:span] ${this.name}`, {
        traceId: this.traceId,
        spanId: this.spanId,
        parentSpanId: this.parentSpanId,
        durationMs,
        status: this.status,
        ...this.attributes,
      });
    }

    // Optional fire-and-forget sampled OTLP export with bounded timeout
    if (OTEL_EXPORTER_OTLP_ENDPOINT && (this.status.code === 'error' || Math.random() <= OTEL_TRACE_SAMPLE_RATE)) {
      void fetch(`${OTEL_EXPORTER_OTLP_ENDPOINT}/v1/traces`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify({
          resourceSpans: [
            {
              scopeSpans: [
                {
                  spans: [
                    {
                      traceId: this.traceId,
                      spanId: this.spanId,
                      ...(this.parentSpanId ? { parentSpanId: this.parentSpanId } : {}),
                      name: this.name,
                      startTimeUnixNano: String(this.startTime * 1_000_000),
                      endTimeUnixNano: String(this.endTime * 1_000_000),
                      attributes: Object.entries(this.attributes).map(([key, val]) => ({
                        key,
                        value: { stringValue: String(val) },
                      })),
                    },
                  ],
                },
              ],
            },
          ],
        }),
      }).catch(() => {});
    }
  }

  getContext(): SpanContext {
    return { traceId: this.traceId, spanId: this.spanId, parentSpanId: this.parentSpanId };
  }
}

/**
 * Runs a block of work inside a named OpenTelemetry span with parent-child linkage.
 */
export async function startSpan<T>(
  name: string,
  fn: (span: Span) => Promise<T> | T,
  attributes?: Record<string, unknown>
): Promise<T> {
  const activeCtx = getTraceContext();
  const traceId = normalizeHexTraceId(activeCtx?.traceId);
  const parentSpanId = typeof activeCtx?.spanId === 'string' ? activeCtx.spanId : undefined;
  const span = new Span(name, traceId, attributes, parentSpanId);

  return runWithTraceContext(
    { ...activeCtx, traceId: span.traceId, spanId: span.spanId, requestId: activeCtx?.requestId },
    async () => {
      try {
        const result = await fn(span);
        span.setStatus('ok');
        return result;
      } catch (err) {
        span.recordException(err as Error);
        throw err;
      } finally {
        span.end();
      }
    }
  );
}

export function getTracer(name = 'default') {
  return {
    name,
    startSpan: <T>(spanName: string, fn: (span: Span) => Promise<T> | T, attrs?: Record<string, unknown>) =>
      startSpan(`${name}:${spanName}`, fn, attrs),
  };
}
