import crypto from 'crypto';
import { OUTBOUND_HTTP_TIMEOUT_MS } from '../config/index';
import { getOrCreateCircuitBreaker } from './resilience/CircuitBreaker';
import { startSpan } from './telemetry';

// ============================================================================
// Stripe integration WITHOUT the SDK (fetch + node:crypto only).
// Hardened with CircuitBreaker, AbortSignal.timeout, Idempotency-Key forwarding,
// and OpenTelemetry span instrumentation (System Design §3.6, §5.1, §7.2).
// ============================================================================

export interface StripePriceMap {
  pro?: string;
  enterprise?: string;
}

export class StripeError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

const stripeCircuit = getOrCreateCircuitBreaker('stripe', {
  failureThreshold: 5,
  resetTimeoutMs: 30_000,
  // Only trip the circuit on 5xx / network / timeout errors — never on 4xx client validation faults
  isFailure: (err) => !(err instanceof StripeError && err.status >= 400 && err.status < 500),
});

function basicAuth(secret: string): string {
  return 'Basic ' + Buffer.from(secret + ':').toString('base64');
}

async function stripeFetch(
  secret: string,
  method: string,
  path: string,
  params?: Record<string, string>,
  idempotencyKey?: string
): Promise<any> {
  const url = 'https://api.stripe.com' + path;
  const headers: Record<string, string> = { Authorization: basicAuth(secret) };
  if (idempotencyKey && method === 'POST') {
    headers['Idempotency-Key'] = idempotencyKey;
  }
  const init: RequestInit = {
    method,
    headers,
    signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS),
  };
  if (params) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = new URLSearchParams(params).toString();
  }

  return startSpan(
    `http.stripe.${method}`,
    async (span) => {
      span.setAttribute('http.method', method);
      span.setAttribute('http.target', path);
      return stripeCircuit.execute(async () => {
        const res = await fetch(url, init);
        span.setAttribute('http.status_code', res.status);
        const body = (await res.json().catch(() => ({}))) as any;
        if (!res.ok) {
          throw new StripeError(
            res.status,
            body?.error?.code ?? 'stripe_error',
            body?.error?.message ?? 'Stripe request failed'
          );
        }
        return body;
      });
    },
    { 'peer.service': 'stripe' }
  );
}

/**
 * Verifies a Stripe webhook signature header (`t=...,v1=...[,v1=...]`).
 */
export function verifyWebhookSignature(
  rawBody: Buffer | string,
  header: string | undefined,
  secret: string,
  toleranceSec = 300
): boolean {
  if (!header || !secret) return false;
  const parts = header.split(',').map((p) => p.trim());
  const ts = parts.find((p) => p.startsWith('t='))?.slice(2);
  const sigs = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!ts || sigs.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - parseInt(ts, 10)) > toleranceSec) return false;

  const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
  const expected = crypto.createHmac('sha256', secret).update(ts + '.').update(payload).digest();
  return sigs.some((s) => {
    try {
      const sig = Buffer.from(s, 'hex');
      return sig.length === expected.length && crypto.timingSafeEqual(sig, expected);
    } catch {
      return false;
    }
  });
}

export interface CheckoutInput {
  orgId: string;
  plan: 'pro' | 'enterprise';
  priceId: string;
  customerEmail: string;
  customerId?: string;
  quantity?: number;
  successUrl: string;
  cancelUrl: string;
  idempotencyKey?: string;
}

export class StripeClient {
  constructor(private readonly secretKey: string) {}

  get enabled(): boolean {
    return this.secretKey.length > 0;
  }

  /** Creates a subscription Checkout Session; forwards optional Idempotency-Key to Stripe. */
  async createCheckoutSession(input: CheckoutInput): Promise<{ id: string; url: string }> {
    const qty = String(input.quantity ?? 1);
    const params: Record<string, string> = {
      mode: 'subscription',
      'line_items[0][price]': input.priceId,
      'line_items[0][quantity]': qty,
      client_reference_id: input.orgId,
      'metadata[orgId]': input.orgId,
      'metadata[plan]': input.plan,
      'metadata[seats]': qty,
      'subscription_data[metadata][orgId]': input.orgId,
      'subscription_data[metadata][plan]': input.plan,
      'subscription_data[metadata][seats]': qty,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
    };
    if (input.customerId) params.customer = input.customerId;
    else params.customer_email = input.customerEmail;
    const session = await stripeFetch(
      this.secretKey,
      'POST',
      '/v1/checkout/sessions',
      params,
      input.idempotencyKey
    );
    return { id: session.id, url: session.url };
  }

  /** Customer portal for self-serve upgrades/cancels/payment updates. */
  async createPortalSession(customerId: string, returnUrl: string, idempotencyKey?: string): Promise<{ url: string }> {
    const session = await stripeFetch(
      this.secretKey,
      'POST',
      '/v1/billing_portal/sessions',
      {
        customer: customerId,
        return_url: returnUrl,
      },
      idempotencyKey
    );
    return { url: session.url };
  }

  /** Fetches a subscription (used when the webhook object lacks metadata). */
  async getSubscription(subscriptionId: string): Promise<any> {
    return stripeFetch(this.secretKey, 'GET', `/v1/subscriptions/${subscriptionId}`);
  }

  /** Fetches invoices for a Stripe customer. */
  async listInvoices(customerId: string, limit = 10): Promise<any[]> {
    const res = await stripeFetch(this.secretKey, 'GET', `/v1/invoices?customer=${customerId}&limit=${limit}`);
    return res?.data ?? [];
  }
}

/** Maps a Stripe price id to our plan via env-configured price ids. */
export function priceToPlan(priceId: string | undefined, map: StripePriceMap): 'pro' | 'enterprise' | null {
  if (!priceId) return null;
  if (map.enterprise && priceId === map.enterprise) return 'enterprise';
  if (map.pro && priceId === map.pro) return 'pro';
  return null;
}
