// ============================================================================
// Composition root — centralized runtime configuration.
//
// ARCHITECTURE NOTE: this is the only place (besides `server.ts`) that may
// read `process.env` for backend settings. Every other layer (API / domain /
// infrastructure) receives plain values via constructor injection or imports
// from here, so environment handling never leaks into business logic.
// ============================================================================

const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const IS_PROD = NODE_ENV === 'production';
export const IS_TEST = NODE_ENV === 'test';
export const IS_VERCEL = Boolean(process.env.VERCEL);
export const DATA_DIR = process.env.DATA_DIR?.trim() || (IS_VERCEL ? '/tmp/data' : '');
export const DB_PATH = process.env.DB_PATH?.trim() || '';
export const MIGRATIONS_DIR =
  process.env.MIGRATIONS_DIR?.trim() ||
  (IS_VERCEL ? `${process.cwd()}/server/infrastructure/db/migrations` : '');

// SECURITY: the JWT signing secret must never fall back to a hardcoded value
// in production — a predictable secret lets anyone forge admin tokens.
// Fail closed at boot instead of serving insecurely.
if (IS_PROD && (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32)) {
  throw new Error('Missing or weak required env var: JWT_SECRET (must be at least 32 characters in production)');
}
// In dev/test a default keeps the starter runnable; tests override via
// `vitest.config.ts` (`test.env.JWT_SECRET`).
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-12345678901234567890';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';
export const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);
export function getBcryptRounds(): number {
  return Number(process.env.BCRYPT_ROUNDS || 12);
}

// SESSION LIFECYCLE (SaaS auth): short-lived access JWT + long-lived opaque
// refresh token (rotated server-side, revocable). A stolen access token is
// only useful for minutes; refresh reuse triggers chain revocation.
export const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
export const REFRESH_TOKEN_TTL_DAYS = parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || '30', 10);

/** Parses '15m'/'2h'/'7d'/'30s' into ms for cookie maxAge. */
export function parseTtlMs(ttl: string, fallbackMs: number): number {
  const m = /^(\d+)(s|m|h|d)$/.exec(ttl.trim());
  if (!m || !m[1] || !m[2]) return fallbackMs;
  const n = parseInt(m[1], 10);
  const unit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[m[2] as 's' | 'm' | 'h' | 'd'];
  return n * unit;
}

export const ACCESS_COOKIE_MAX_AGE_MS = parseTtlMs(ACCESS_TOKEN_TTL, 15 * 60_000);
export const REFRESH_COOKIE_MAX_AGE_MS = REFRESH_TOKEN_TTL_DAYS * 86_400_000;

// Public base URL used to build email links (verify / reset / invite).
export const APP_URL = process.env.APP_URL || 'http://localhost:40001';

// Sunset date for legacy /api shim (RFC 8594 Sunset date format / ISO date).
export const LEGACY_API_SUNSET = process.env.LEGACY_API_SUNSET?.trim() || '2026-12-31';

// Observability knobs. `ERROR_WEBHOOK_URL` (Slack/PagerDuty/ingest endpoint)
// receives fire-and-forget 5xx reports; unset = log only.
export const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
export const ERROR_WEBHOOK_URL = process.env.ERROR_WEBHOOK_URL || '';
export const SENTRY_DSN = process.env.SENTRY_DSN?.trim() || '';
export const SENTRY_ENVIRONMENT = process.env.SENTRY_ENVIRONMENT?.trim() || NODE_ENV;
export const OTEL_EXPORTER_OTLP_ENDPOINT = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim() || '';
export { NODE_ENV };

// Billing (Stripe). All optional: when STRIPE_SECRET_KEY is unset the
// checkout/portal endpoints answer 501 (fail-explicit) while the webhook
// rejects everything (no secret = cannot verify). Price ids map Stripe
// prices to our plans (see priceToPlan in infrastructure/billing.ts).
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || (NODE_ENV === 'test' ? 'whsec_test_secret' : '');
export const STRIPE_PRICE_PRO = process.env.STRIPE_PRICE_PRO || '';
export const STRIPE_PRICE_ENTERPRISE = process.env.STRIPE_PRICE_ENTERPRISE || '';

// CORS allowlist. `.env` documents a comma-separated list, so split it here
// into a real array — passing the raw string to `cors({ origin })` would only
// ever match a single origin and silently reject the rest.
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || APP_URL)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Express `trust proxy` controls how `req.ip` (used by rate limiters) is
// derived behind a reverse proxy. Keep it configurable: '1' for a single
// proxy (most PaaS), '0' for direct exposure.
export const TRUST_PROXY = process.env.TRUST_PROXY ?? '1';
export const PROXY_HEADERS = process.env.PROXY_HEADERS || process.env.X_FORWARDED_FOR || '';
export const PROXY_HEADERS_SEEN = Boolean(PROXY_HEADERS);
export const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 40001;

// Database URL (Postgres connection string).
// When unset, the application boots using local SQLite (better-sqlite3) for dev/test.
// When set, the application connects to PostgreSQL for production multi-instance operation.
export const DATABASE_URL = process.env.DATABASE_URL?.trim() || '';
// PostgreSQL TLS verification: verify certificates by default in production.
// Provide a custom CA bundle via `PG_SSL_CA`, or explicitly opt out only in controlled environments.
export const PG_SSL_REJECT_UNAUTHORIZED = process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false';
export const PG_SSL_CA = process.env.PG_SSL_CA?.trim() || '';
// Connection pool & timeout hardening (System Design §2.5, §3.4)
export const PG_POOL_MAX = Math.max(1, parseInt(process.env.PG_POOL_MAX || '20', 10) || 20);
export const PG_CONNECTION_TIMEOUT_MS = Math.max(500, parseInt(process.env.PG_CONNECTION_TIMEOUT_MS || '5000', 10) || 5000);
export const PG_IDLE_TIMEOUT_MS = Math.max(1000, parseInt(process.env.PG_IDLE_TIMEOUT_MS || '30000', 10) || 30000);
export const PG_STATEMENT_TIMEOUT_MS = Math.max(1000, parseInt(process.env.PG_STATEMENT_TIMEOUT_MS || '15000', 10) || 15000);
export const SQLITE_BUSY_TIMEOUT_MS = Math.max(500, parseInt(process.env.SQLITE_BUSY_TIMEOUT_MS || '5000', 10) || 5000);

// Reverse-proxy & HTTP server resilience (System Design §1.1, §1.5)
export const JSON_BODY_LIMIT = process.env.JSON_BODY_LIMIT?.trim() || '256kb';
export const HTTP_KEEP_ALIVE_TIMEOUT_MS = Math.max(5000, parseInt(process.env.HTTP_KEEP_ALIVE_TIMEOUT_MS || '65000', 10) || 65000);
export const HTTP_HEADERS_TIMEOUT_MS = Math.max(6000, parseInt(process.env.HTTP_HEADERS_TIMEOUT_MS || '66000', 10) || 66000);
export const HTTP_REQUEST_TIMEOUT_MS = Math.max(5000, parseInt(process.env.HTTP_REQUEST_TIMEOUT_MS || '30000', 10) || 30000);
export const SHUTDOWN_TIMEOUT_MS = Math.max(1000, parseInt(process.env.SHUTDOWN_TIMEOUT_MS || '15000', 10) || 15000);

// Queue backpressure, worker concurrency & outbound resilience (System Design §4.1–§5.1)
export const QUEUE_MAX_DEPTH = Math.max(1, parseInt(process.env.QUEUE_MAX_DEPTH || '5000', 10) || 5000);
export const QUEUE_MAX_ORG_DEPTH = Math.max(1, parseInt(process.env.QUEUE_MAX_ORG_DEPTH || '500', 10) || 500);
export const QUEUE_WORKER_CONCURRENCY = Math.max(1, parseInt(process.env.QUEUE_WORKER_CONCURRENCY || '4', 10) || 4);
export const OUTBOUND_HTTP_TIMEOUT_MS = Math.max(500, parseInt(process.env.OUTBOUND_HTTP_TIMEOUT_MS || '10000', 10) || 10000);
export const OTEL_TRACE_SAMPLE_RATE = Math.min(1, Math.max(0, Number(process.env.OTEL_TRACE_SAMPLE_RATE ?? '1')));

// Redis URL for distributed rate limiting, queue locking, and telemetry.
// When unset, in-memory fallbacks are used automatically.
export const REDIS_URL = process.env.REDIS_URL?.trim() || '';

// Mailer configuration:
// MAILER_DRIVER='log' writes .eml files to data/outbox/ (dev/test).
// MAILER_DRIVER='resend' delivers live emails via Resend API using RESEND_API_KEY.
export const MAILER_DRIVER = (process.env.MAILER_DRIVER?.trim() || 'log') as 'log' | 'resend';
export const RESEND_API_KEY = process.env.RESEND_API_KEY?.trim() || '';
export const MAIL_FROM = process.env.MAIL_FROM?.trim() || 'noreply@example.com';

// Storage configuration:
// STORAGE_DRIVER='local' stores uploaded files in data/uploads/ (dev/test).
// STORAGE_DRIVER='s3' uploads files to AWS S3, Cloudflare R2, MinIO, etc.
export const STORAGE_DRIVER = (process.env.STORAGE_DRIVER?.trim() || 'local') as 'local' | 's3';
export const S3_BUCKET = process.env.S3_BUCKET?.trim() || '';
export const S3_REGION = process.env.S3_REGION?.trim() || 'us-east-1';
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID?.trim() || '';
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY?.trim() || '';
export const S3_ENDPOINT = process.env.S3_ENDPOINT?.trim() || '';

// OAuth / OIDC Provider Credentials (Google & GitHub)
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim() || '';
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
export const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID?.trim() || '';
export const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET?.trim() || '';

// WebAuthn / FIDO2 Passkeys Relying Party Config
export const RP_NAME = process.env.RP_NAME?.trim() || 'Clean Architecture';
let defaultRpId = 'localhost';
try {
  defaultRpId = new URL(APP_URL).hostname;
} catch {
  defaultRpId = 'localhost';
}
export const RP_ID = process.env.RP_ID?.trim() || defaultRpId;
export const RP_ORIGIN = process.env.RP_ORIGIN?.trim() || APP_URL;

export default {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL_DAYS,
  APP_URL,
  LOG_LEVEL,
  ERROR_WEBHOOK_URL,
  SENTRY_DSN,
  SENTRY_ENVIRONMENT,
  OTEL_EXPORTER_OTLP_ENDPOINT,
  NODE_ENV,
  STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET,
  STRIPE_PRICE_PRO,
  STRIPE_PRICE_ENTERPRISE,
  CORS_ORIGINS,
  TRUST_PROXY,
  PROXY_HEADERS,
  PROXY_HEADERS_SEEN,
  PORT,
  IS_PROD,
  IS_VERCEL,
  DATA_DIR,
  DATABASE_URL,
  PG_SSL_REJECT_UNAUTHORIZED,
  PG_SSL_CA,
  PG_POOL_MAX,
  PG_CONNECTION_TIMEOUT_MS,
  PG_IDLE_TIMEOUT_MS,
  PG_STATEMENT_TIMEOUT_MS,
  SQLITE_BUSY_TIMEOUT_MS,
  JSON_BODY_LIMIT,
  HTTP_KEEP_ALIVE_TIMEOUT_MS,
  HTTP_HEADERS_TIMEOUT_MS,
  HTTP_REQUEST_TIMEOUT_MS,
  SHUTDOWN_TIMEOUT_MS,
  QUEUE_MAX_DEPTH,
  QUEUE_MAX_ORG_DEPTH,
  QUEUE_WORKER_CONCURRENCY,
  OUTBOUND_HTTP_TIMEOUT_MS,
  OTEL_TRACE_SAMPLE_RATE,
  REDIS_URL,
  MAILER_DRIVER,
  RESEND_API_KEY,
  MAIL_FROM,
  STORAGE_DRIVER,
  S3_BUCKET,
  S3_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  S3_ENDPOINT,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  RP_NAME,
  RP_ID,
  RP_ORIGIN,
  LEGACY_API_SUNSET,
  BCRYPT_ROUNDS,
};