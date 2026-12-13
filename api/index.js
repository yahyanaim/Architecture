var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/config/index.ts
function getBcryptRounds() {
  return Number(process.env.BCRYPT_ROUNDS || 12);
}
function parseTtlMs(ttl, fallbackMs) {
  const m = /^(\d+)(s|m|h|d)$/.exec(ttl.trim());
  if (!m || !m[1] || !m[2]) return fallbackMs;
  const n = parseInt(m[1], 10);
  const unit = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]];
  return n * unit;
}
var NODE_ENV, IS_PROD, IS_TEST, IS_VERCEL, DATA_DIR, DB_PATH, MIGRATIONS_DIR, JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS, ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL_DAYS, ACCESS_COOKIE_MAX_AGE_MS, REFRESH_COOKIE_MAX_AGE_MS, APP_URL, LEGACY_API_SUNSET, LOG_LEVEL, ERROR_WEBHOOK_URL, SENTRY_DSN, SENTRY_ENVIRONMENT, OTEL_EXPORTER_OTLP_ENDPOINT, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_PRO, STRIPE_PRICE_ENTERPRISE, CORS_ORIGINS, TRUST_PROXY, PROXY_HEADERS, PROXY_HEADERS_SEEN, PORT, DATABASE_URL, PG_SSL_REJECT_UNAUTHORIZED, PG_SSL_CA, PG_POOL_MAX, PG_CONNECTION_TIMEOUT_MS, PG_IDLE_TIMEOUT_MS, PG_STATEMENT_TIMEOUT_MS, SQLITE_BUSY_TIMEOUT_MS, JSON_BODY_LIMIT, HTTP_KEEP_ALIVE_TIMEOUT_MS, HTTP_HEADERS_TIMEOUT_MS, HTTP_REQUEST_TIMEOUT_MS, SHUTDOWN_TIMEOUT_MS, QUEUE_MAX_DEPTH, QUEUE_MAX_ORG_DEPTH, QUEUE_WORKER_CONCURRENCY, OUTBOUND_HTTP_TIMEOUT_MS, OTEL_TRACE_SAMPLE_RATE, REDIS_URL, MAILER_DRIVER, RESEND_API_KEY, MAIL_FROM, STORAGE_DRIVER, S3_BUCKET, S3_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_ENDPOINT, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, RP_NAME, defaultRpId, RP_ID, RP_ORIGIN;
var init_config = __esm({
  "server/config/index.ts"() {
    "use strict";
    NODE_ENV = process.env.NODE_ENV ?? "development";
    IS_PROD = NODE_ENV === "production";
    IS_TEST = NODE_ENV === "test";
    IS_VERCEL = Boolean(process.env.VERCEL);
    DATA_DIR = process.env.DATA_DIR?.trim() || (IS_VERCEL ? "/tmp/data" : "");
    DB_PATH = process.env.DB_PATH?.trim() || "";
    MIGRATIONS_DIR = process.env.MIGRATIONS_DIR?.trim() || (IS_VERCEL ? `${process.cwd()}/server/infrastructure/db/migrations` : "");
    if (IS_PROD && (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32)) {
      throw new Error("Missing or weak required env var: JWT_SECRET (must be at least 32 characters in production)");
    }
    JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-12345678901234567890";
    JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";
    BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);
    ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || "15m";
    REFRESH_TOKEN_TTL_DAYS = parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || "30", 10);
    ACCESS_COOKIE_MAX_AGE_MS = parseTtlMs(ACCESS_TOKEN_TTL, 15 * 6e4);
    REFRESH_COOKIE_MAX_AGE_MS = REFRESH_TOKEN_TTL_DAYS * 864e5;
    APP_URL = process.env.APP_URL || "http://localhost:40001";
    LEGACY_API_SUNSET = process.env.LEGACY_API_SUNSET?.trim() || "2026-12-31";
    LOG_LEVEL = process.env.LOG_LEVEL || "info";
    ERROR_WEBHOOK_URL = process.env.ERROR_WEBHOOK_URL || "";
    SENTRY_DSN = process.env.SENTRY_DSN?.trim() || "";
    SENTRY_ENVIRONMENT = process.env.SENTRY_ENVIRONMENT?.trim() || NODE_ENV;
    OTEL_EXPORTER_OTLP_ENDPOINT = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim() || "";
    STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
    STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || (NODE_ENV === "test" ? "whsec_test_secret" : "");
    STRIPE_PRICE_PRO = process.env.STRIPE_PRICE_PRO || "";
    STRIPE_PRICE_ENTERPRISE = process.env.STRIPE_PRICE_ENTERPRISE || "";
    CORS_ORIGINS = (process.env.CORS_ORIGIN || APP_URL).split(",").map((s) => s.trim()).filter(Boolean);
    TRUST_PROXY = process.env.TRUST_PROXY ?? "1";
    PROXY_HEADERS = process.env.PROXY_HEADERS || process.env.X_FORWARDED_FOR || "";
    PROXY_HEADERS_SEEN = Boolean(PROXY_HEADERS);
    PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 40001;
    DATABASE_URL = process.env.DATABASE_URL?.trim() || "";
    PG_SSL_REJECT_UNAUTHORIZED = process.env.PG_SSL_REJECT_UNAUTHORIZED !== "false";
    PG_SSL_CA = process.env.PG_SSL_CA?.trim() || "";
    PG_POOL_MAX = Math.max(1, parseInt(process.env.PG_POOL_MAX || "20", 10) || 20);
    PG_CONNECTION_TIMEOUT_MS = Math.max(500, parseInt(process.env.PG_CONNECTION_TIMEOUT_MS || "5000", 10) || 5e3);
    PG_IDLE_TIMEOUT_MS = Math.max(1e3, parseInt(process.env.PG_IDLE_TIMEOUT_MS || "30000", 10) || 3e4);
    PG_STATEMENT_TIMEOUT_MS = Math.max(1e3, parseInt(process.env.PG_STATEMENT_TIMEOUT_MS || "15000", 10) || 15e3);
    SQLITE_BUSY_TIMEOUT_MS = Math.max(500, parseInt(process.env.SQLITE_BUSY_TIMEOUT_MS || "5000", 10) || 5e3);
    JSON_BODY_LIMIT = process.env.JSON_BODY_LIMIT?.trim() || "256kb";
    HTTP_KEEP_ALIVE_TIMEOUT_MS = Math.max(5e3, parseInt(process.env.HTTP_KEEP_ALIVE_TIMEOUT_MS || "65000", 10) || 65e3);
    HTTP_HEADERS_TIMEOUT_MS = Math.max(6e3, parseInt(process.env.HTTP_HEADERS_TIMEOUT_MS || "66000", 10) || 66e3);
    HTTP_REQUEST_TIMEOUT_MS = Math.max(5e3, parseInt(process.env.HTTP_REQUEST_TIMEOUT_MS || "30000", 10) || 3e4);
    SHUTDOWN_TIMEOUT_MS = Math.max(1e3, parseInt(process.env.SHUTDOWN_TIMEOUT_MS || "15000", 10) || 15e3);
    QUEUE_MAX_DEPTH = Math.max(1, parseInt(process.env.QUEUE_MAX_DEPTH || "5000", 10) || 5e3);
    QUEUE_MAX_ORG_DEPTH = Math.max(1, parseInt(process.env.QUEUE_MAX_ORG_DEPTH || "500", 10) || 500);
    QUEUE_WORKER_CONCURRENCY = Math.max(1, parseInt(process.env.QUEUE_WORKER_CONCURRENCY || "4", 10) || 4);
    OUTBOUND_HTTP_TIMEOUT_MS = Math.max(500, parseInt(process.env.OUTBOUND_HTTP_TIMEOUT_MS || "10000", 10) || 1e4);
    OTEL_TRACE_SAMPLE_RATE = Math.min(1, Math.max(0, Number(process.env.OTEL_TRACE_SAMPLE_RATE ?? "1")));
    REDIS_URL = process.env.REDIS_URL?.trim() || "";
    MAILER_DRIVER = process.env.MAILER_DRIVER?.trim() || "log";
    RESEND_API_KEY = process.env.RESEND_API_KEY?.trim() || "";
    MAIL_FROM = process.env.MAIL_FROM?.trim() || "noreply@example.com";
    STORAGE_DRIVER = process.env.STORAGE_DRIVER?.trim() || "local";
    S3_BUCKET = process.env.S3_BUCKET?.trim() || "";
    S3_REGION = process.env.S3_REGION?.trim() || "us-east-1";
    AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID?.trim() || "";
    AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY?.trim() || "";
    S3_ENDPOINT = process.env.S3_ENDPOINT?.trim() || "";
    GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim() || "";
    GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
    GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID?.trim() || "";
    GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET?.trim() || "";
    RP_NAME = process.env.RP_NAME?.trim() || "Clean Architecture";
    defaultRpId = "localhost";
    try {
      defaultRpId = new URL(APP_URL).hostname;
    } catch {
      defaultRpId = "localhost";
    }
    RP_ID = process.env.RP_ID?.trim() || defaultRpId;
    RP_ORIGIN = process.env.RP_ORIGIN?.trim() || APP_URL;
  }
});

// server/infrastructure/redis.ts
import Redis from "ioredis";
function getRedisClient() {
  if (!REDIS_URL) return null;
  if (!client) {
    client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false
    });
    client.on("error", (err) => {
      logger.warn("[redis] connection error", { error: err.message });
    });
    client.on("connect", () => {
      logger.info("[redis] connected");
    });
  }
  return client;
}
var client, isRedisActive;
var init_redis = __esm({
  "server/infrastructure/redis.ts"() {
    "use strict";
    init_config();
    init_observability();
    client = null;
    isRedisActive = Boolean(REDIS_URL);
  }
});

// server/infrastructure/observability.ts
import { AsyncLocalStorage } from "async_hooks";
import * as Sentry from "@sentry/node";
function runWithTraceContext(context, fn) {
  return traceStorage.run(context, fn);
}
function getTraceContext() {
  return traceStorage.getStore();
}
function initSentry(dsn = SENTRY_DSN, environment = SENTRY_ENVIRONMENT) {
  if (!dsn) return false;
  try {
    Sentry.init({
      dsn,
      environment: environment || NODE_ENV || "development",
      tracesSampleRate: 1,
      integrations: []
    });
    sentryInitialized = true;
    return true;
  } catch (err) {
    console.error("[sentry] failed to initialize:", err);
    return false;
  }
}
function redactPII(value) {
  if (typeof value === "string") {
    return value.replace(EMAIL_REGEX, "***");
  }
  if (Array.isArray(value)) {
    return value.map(redactPII);
  }
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const lower = k.toLowerCase();
      if (lower === "email" || lower.endsWith("email")) {
        out[k] = "***";
      } else if (SENSITIVE_KEYS.has(lower) || lower.includes("password") || lower.includes("secret")) {
        out[k] = "***";
      } else {
        out[k] = redactPII(v);
      }
    }
    return out;
  }
  return value;
}
function emit(level, msg, fields = {}) {
  if (ORDER[level] < ORDER[MIN]) return;
  const cleanMsg = typeof msg === "string" ? msg.replace(EMAIL_REGEX, "***") : msg;
  const cleanFields = redactPII(fields);
  const activeCtx = getTraceContext();
  const traceFields = {};
  if (activeCtx?.traceId && cleanFields.traceId === void 0) {
    traceFields.traceId = activeCtx.traceId;
  }
  if (activeCtx?.requestId && cleanFields.requestId === void 0) {
    traceFields.requestId = activeCtx.requestId;
  }
  const line = JSON.stringify({
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    level,
    msg: cleanMsg,
    pid: process.pid,
    ...traceFields,
    ...cleanFields
  });
  if (level === "error" || level === "warn") console.error(line);
  else console.log(line);
}
function reportError(err, ctx = {}) {
  const activeCtx = getTraceContext();
  const traceId = ctx.traceId || ctx.requestId || activeCtx?.traceId;
  const requestId2 = ctx.requestId || activeCtx?.requestId;
  const mergedCtx = { ...ctx };
  if (traceId && !mergedCtx.traceId) mergedCtx.traceId = traceId;
  if (requestId2 && !mergedCtx.requestId) mergedCtx.requestId = requestId2;
  logger.error(err.message, { ...mergedCtx, stack: err.stack });
  if (sentryInitialized || SENTRY_DSN) {
    if (!sentryInitialized && SENTRY_DSN) {
      initSentry();
    }
    if (sentryInitialized) {
      try {
        Sentry.withScope((scope) => {
          if (traceId) scope.setTag("traceId", traceId);
          if (requestId2) scope.setTag("requestId", requestId2);
          scope.setTag("node_env", SENTRY_ENVIRONMENT || NODE_ENV || "development");
          if (ctx.url) scope.setExtra("url", String(ctx.url));
          if (ctx.method) scope.setExtra("method", String(ctx.method));
          const redacted = redactPII(mergedCtx);
          scope.setContext("details", redacted);
          Sentry.captureException(err);
        });
      } catch (sentryErr) {
        console.error("[sentry] failed to capture exception:", sentryErr);
      }
    }
  }
  if (!ERROR_WEBHOOK_URL) return;
  try {
    void fetch(ERROR_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3e3),
      body: JSON.stringify({
        text: `5xx: ${err.message}`,
        ctx: redactPII(mergedCtx),
        at: (/* @__PURE__ */ new Date()).toISOString()
      })
    }).catch(() => void 0);
  } catch {
  }
}
function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p / 100 * sorted.length) - 1));
  return sorted[idx] ?? 0;
}
function metricsMiddleware(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    const route = req.route?.path ? `${req.method} ${req.baseUrl + req.route.path}` : `${req.method} [unmatched]`;
    const duration = Date.now() - start;
    const s = stats.get(route) ?? { count: 0, errors: 0, totalMs: 0, samples: [] };
    s.count += 1;
    if (res.statusCode >= 500) s.errors += 1;
    s.totalMs += duration;
    if (s.samples.length >= MAX_LATENCY_SAMPLES) s.samples.shift();
    s.samples.push(duration);
    stats.set(route, s);
    try {
      const redis = getRedisClient?.();
      if (redis) {
        const pipeline = redis.pipeline();
        pipeline.hincrby("metrics:count", route, 1);
        if (res.statusCode >= 500) {
          pipeline.hincrby("metrics:errors", route, 1);
        }
        pipeline.hincrby("metrics:total_ms", route, duration);
        pipeline.exec().catch(() => {
        });
      }
    } catch {
    }
  });
  next();
}
async function getMetricsSnapshot() {
  const computeLocalPercentiles = (route) => {
    const local = stats.get(route);
    if (!local || local.samples.length === 0) return { p50Ms: 0, p95Ms: 0, p99Ms: 0 };
    const sorted = [...local.samples].sort((a, b) => a - b);
    return {
      p50Ms: percentile(sorted, 50),
      p95Ms: percentile(sorted, 95),
      p99Ms: percentile(sorted, 99)
    };
  };
  try {
    const redis = getRedisClient?.();
    if (redis) {
      const [counts, errors, totalMs] = await Promise.all([
        redis.hgetall("metrics:count"),
        redis.hgetall("metrics:errors"),
        redis.hgetall("metrics:total_ms")
      ]);
      const routes = /* @__PURE__ */ new Set([...Object.keys(counts), ...Object.keys(errors), ...Object.keys(totalMs)]);
      const out2 = {};
      for (const route of routes) {
        const count = parseInt(counts[route] || "0", 10);
        const errCount = parseInt(errors[route] || "0", 10);
        const ms = parseInt(totalMs[route] || "0", 10);
        out2[route] = {
          count,
          errors: errCount,
          avgMs: count > 0 ? Math.round(ms / count) : 0,
          ...computeLocalPercentiles(route)
        };
      }
      return out2;
    }
  } catch {
  }
  const out = {};
  for (const [route, s] of stats) {
    out[route] = {
      count: s.count,
      errors: s.errors,
      avgMs: s.count ? Math.round(s.totalMs / s.count) : 0,
      ...computeLocalPercentiles(route)
    };
  }
  return out;
}
function formatPrometheusMetrics(routes, saturation) {
  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const lines = [
    "# HELP http_requests_total Total HTTP requests by route",
    "# TYPE http_requests_total counter"
  ];
  for (const [route, s] of Object.entries(routes)) {
    lines.push(`http_requests_total{route="${esc(route)}"} ${s.count}`);
  }
  lines.push("# HELP http_request_errors_total Total HTTP 5xx responses by route", "# TYPE http_request_errors_total counter");
  for (const [route, s] of Object.entries(routes)) {
    lines.push(`http_request_errors_total{route="${esc(route)}"} ${s.errors}`);
  }
  lines.push("# HELP http_request_duration_ms_p95 95th percentile HTTP request duration in ms", "# TYPE http_request_duration_ms_p95 gauge");
  for (const [route, s] of Object.entries(routes)) {
    lines.push(`http_request_duration_ms_p95{route="${esc(route)}"} ${s.p95Ms}`);
  }
  if (saturation?.pgPool) {
    lines.push(
      "# HELP pg_pool_connections PostgreSQL pool connection counts",
      "# TYPE pg_pool_connections gauge",
      `pg_pool_connections{state="total"} ${saturation.pgPool.totalCount}`,
      `pg_pool_connections{state="idle"} ${saturation.pgPool.idleCount}`,
      `pg_pool_connections{state="waiting"} ${saturation.pgPool.waitingCount}`,
      `pg_pool_connections{state="max"} ${saturation.pgPool.max}`
    );
  }
  if (saturation?.queue) {
    lines.push(
      "# HELP job_queue_jobs Background job counts by status",
      "# TYPE job_queue_jobs gauge",
      `job_queue_jobs{status="queued"} ${saturation.queue.pending}`,
      `job_queue_jobs{status="running"} ${saturation.queue.running}`,
      `job_queue_jobs{status="dead"} ${saturation.queue.dead}`,
      "# HELP job_queue_oldest_queued_age_ms Age in milliseconds of oldest queued job",
      "# TYPE job_queue_oldest_queued_age_ms gauge",
      `job_queue_oldest_queued_age_ms ${saturation.queue.oldestQueuedAgeMs}`
    );
  }
  if (saturation?.cache) {
    lines.push(
      "# HELP cache_hit_rate Cache-aside hit ratio (0-1)",
      "# TYPE cache_hit_rate gauge",
      `cache_hit_rate ${saturation.cache.hitRate}`
    );
  }
  return lines.join("\n") + "\n";
}
var traceStorage, sentryInitialized, ORDER, MIN, EMAIL_REGEX, SENSITIVE_KEYS, logger, MAX_LATENCY_SAMPLES, stats;
var init_observability = __esm({
  "server/infrastructure/observability.ts"() {
    "use strict";
    init_config();
    init_redis();
    traceStorage = new AsyncLocalStorage();
    sentryInitialized = false;
    if (SENTRY_DSN) {
      initSentry();
    }
    ORDER = { debug: 0, info: 1, warn: 2, error: 3 };
    MIN = ["debug", "info", "warn", "error"].includes(LOG_LEVEL) ? LOG_LEVEL : "info";
    EMAIL_REGEX = /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g;
    SENSITIVE_KEYS = /* @__PURE__ */ new Set([
      "email",
      "password",
      "secret",
      "token",
      "authorization",
      "creditcard",
      "recoverycode",
      "apikey",
      "keyhash"
    ]);
    logger = {
      debug: (msg, fields) => emit("debug", msg, fields),
      info: (msg, fields) => emit("info", msg, fields),
      warn: (msg, fields) => emit("warn", msg, fields),
      error: (msg, fields) => emit("error", msg, fields),
      /** Logger bound to a request (propagates `x-request-id` and `x-trace-id` into every line). */
      forRequest: (req) => ({
        debug: (msg, fields) => emit("debug", msg, { requestId: req.requestId, traceId: req.traceId, ...fields }),
        info: (msg, fields) => emit("info", msg, { requestId: req.requestId, traceId: req.traceId, ...fields }),
        warn: (msg, fields) => emit("warn", msg, { requestId: req.requestId, traceId: req.traceId, ...fields }),
        error: (msg, fields) => emit("error", msg, { requestId: req.requestId, traceId: req.traceId, ...fields })
      })
    };
    MAX_LATENCY_SAMPLES = 512;
    stats = /* @__PURE__ */ new Map();
  }
});

// server/infrastructure/telemetry.ts
import crypto from "crypto";
function generateTraceId() {
  return crypto.randomBytes(16).toString("hex");
}
function generateSpanId() {
  return crypto.randomBytes(8).toString("hex");
}
function normalizeHexTraceId(raw) {
  if (!raw) return generateTraceId();
  const stripped = raw.toLowerCase().replace(/-/g, "");
  if (HEX_32.test(stripped)) return stripped;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 32);
}
function parseTraceparent(header) {
  if (!header) return null;
  const parts = header.trim().toLowerCase().split("-");
  if (parts.length !== 4) return null;
  const [version, traceId, parentSpanId, flags] = parts;
  if (version !== "00" || !HEX_32.test(traceId) || !HEX_16.test(parentSpanId)) return null;
  if (traceId === "00000000000000000000000000000000" || parentSpanId === "0000000000000000") return null;
  const sampled = (parseInt(flags || "01", 16) & 1) === 1;
  return { traceId, parentSpanId, sampled };
}
function formatTraceparent(traceId, spanId, sampled = true) {
  return `00-${normalizeHexTraceId(traceId)}-${HEX_16.test(spanId) ? spanId : generateSpanId()}-${sampled ? "01" : "00"}`;
}
async function startSpan(name, fn, attributes) {
  const activeCtx = getTraceContext();
  const traceId = normalizeHexTraceId(activeCtx?.traceId);
  const parentSpanId = typeof activeCtx?.spanId === "string" ? activeCtx.spanId : void 0;
  const span = new Span(name, traceId, attributes, parentSpanId);
  return runWithTraceContext(
    { ...activeCtx, traceId: span.traceId, spanId: span.spanId, requestId: activeCtx?.requestId },
    async () => {
      try {
        const result = await fn(span);
        span.setStatus("ok");
        return result;
      } catch (err) {
        span.recordException(err);
        throw err;
      } finally {
        span.end();
      }
    }
  );
}
var HEX_32, HEX_16, Span;
var init_telemetry = __esm({
  "server/infrastructure/telemetry.ts"() {
    "use strict";
    init_observability();
    init_config();
    HEX_32 = /^[0-9a-f]{32}$/;
    HEX_16 = /^[0-9a-f]{16}$/;
    Span = class {
      constructor(name, traceId, initialAttributes = {}, parentSpanId) {
        this.name = name;
        this.status = { code: "ok" };
        this.spanId = generateSpanId();
        this.traceId = normalizeHexTraceId(traceId || getTraceContext()?.traceId);
        this.parentSpanId = parentSpanId || getTraceContext()?.spanId;
        this.startTime = Date.now();
        this.attributes = { ...initialAttributes };
      }
      setAttribute(key, value) {
        this.attributes[key] = value;
        return this;
      }
      setAttributes(attrs) {
        Object.assign(this.attributes, attrs);
        return this;
      }
      setStatus(code, message) {
        this.status = { code, message };
        return this;
      }
      recordException(err) {
        this.status = { code: "error", message: err.message };
        this.attributes["error.name"] = err.name;
        this.attributes["error.message"] = err.message;
        this.attributes["error.stack"] = err.stack;
        return this;
      }
      end() {
        if (this.endTime) return;
        this.endTime = Date.now();
        const durationMs = this.endTime - this.startTime;
        if (this.status.code === "error") {
          logger.warn(`[otel:span] ${this.name} failed`, {
            traceId: this.traceId,
            spanId: this.spanId,
            parentSpanId: this.parentSpanId,
            durationMs,
            status: this.status,
            ...this.attributes
          });
        } else {
          logger.debug(`[otel:span] ${this.name}`, {
            traceId: this.traceId,
            spanId: this.spanId,
            parentSpanId: this.parentSpanId,
            durationMs,
            status: this.status,
            ...this.attributes
          });
        }
        if (OTEL_EXPORTER_OTLP_ENDPOINT && (this.status.code === "error" || Math.random() <= OTEL_TRACE_SAMPLE_RATE)) {
          void fetch(`${OTEL_EXPORTER_OTLP_ENDPOINT}/v1/traces`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(3e3),
            body: JSON.stringify({
              resourceSpans: [
                {
                  scopeSpans: [
                    {
                      spans: [
                        {
                          traceId: this.traceId,
                          spanId: this.spanId,
                          ...this.parentSpanId ? { parentSpanId: this.parentSpanId } : {},
                          name: this.name,
                          startTimeUnixNano: String(this.startTime * 1e6),
                          endTimeUnixNano: String(this.endTime * 1e6),
                          attributes: Object.entries(this.attributes).map(([key, val]) => ({
                            key,
                            value: { stringValue: String(val) }
                          }))
                        }
                      ]
                    }
                  ]
                }
              ]
            })
          }).catch(() => {
          });
        }
      }
      getContext() {
        return { traceId: this.traceId, spanId: this.spanId, parentSpanId: this.parentSpanId };
      }
    };
  }
});

// server/infrastructure/pg.ts
var pg_exports = {};
__export(pg_exports, {
  closePgPool: () => closePgPool,
  getActivePgClient: () => getActivePgClient,
  getPgPool: () => getPgPool,
  getPgPoolStats: () => getPgPoolStats,
  pgExecutor: () => pgExecutor,
  runWithPgClient: () => runWithPgClient
});
import { AsyncLocalStorage as AsyncLocalStorage2 } from "async_hooks";
import pg from "pg";
function runWithPgClient(client2, fn) {
  return txClientStorage.run(client2, fn);
}
function getActivePgClient() {
  return txClientStorage.getStore();
}
function getPgPool() {
  if (!pool) {
    if (!DATABASE_URL) {
      throw new Error("DATABASE_URL is not set in configuration");
    }
    const isLocalhost = DATABASE_URL.includes("localhost") || DATABASE_URL.includes("127.0.0.1");
    const useSsl = IS_PROD && !isLocalhost;
    pool = new Pool({
      connectionString: DATABASE_URL,
      max: PG_POOL_MAX,
      connectionTimeoutMillis: PG_CONNECTION_TIMEOUT_MS,
      idleTimeoutMillis: PG_IDLE_TIMEOUT_MS,
      statement_timeout: PG_STATEMENT_TIMEOUT_MS,
      ssl: useSsl ? {
        rejectUnauthorized: PG_SSL_REJECT_UNAUTHORIZED,
        ...PG_SSL_CA ? { ca: PG_SSL_CA } : {}
      } : void 0
    });
    pool.on("error", (err) => {
      logger.error("[pg] unexpected idle client error", { error: err.message });
    });
  }
  return pool;
}
function getPgPoolStats() {
  if (!pool) {
    return { active: false, totalCount: 0, idleCount: 0, waitingCount: 0, max: PG_POOL_MAX };
  }
  return {
    active: true,
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
    max: PG_POOL_MAX
  };
}
async function closePgPool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
function sqlOperationName(text) {
  const m = /^\s*([a-zA-Z]+)/.exec(text);
  return m?.[1]?.toUpperCase() || "QUERY";
}
var Pool, pool, txClientStorage, pgExecutor;
var init_pg = __esm({
  "server/infrastructure/pg.ts"() {
    "use strict";
    init_config();
    init_observability();
    init_telemetry();
    ({ Pool } = pg);
    pool = null;
    txClientStorage = new AsyncLocalStorage2();
    pgExecutor = {
      async query(text, params) {
        const activeClient = getActivePgClient();
        const runner = activeClient ?? getPgPool();
        const op = sqlOperationName(text);
        return startSpan(
          `db.pg.${op}`,
          async (span) => {
            span.setAttribute("db.system", "postgresql");
            span.setAttribute("db.operation", op);
            span.setAttribute("db.in_transaction", Boolean(activeClient));
            const result = await runner.query(text, params);
            span.setAttribute("db.row_count", result.rowCount ?? result.rows.length);
            return {
              rows: result.rows,
              rowCount: result.rowCount
            };
          },
          { "db.system": "postgresql" }
        );
      }
    };
  }
});

// server/vercel-handler.ts
import crypto24 from "crypto";
import bcrypt2 from "bcryptjs";

// server/app.ts
import express2 from "express";
import path5 from "path";
import fs6 from "fs";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit5 from "express-rate-limit";

// server/domain/exceptions/AppError.ts
var AppError = class extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }
};

// server/domain/exceptions/ValidationException.ts
var ValidationException = class extends AppError {
  constructor(message, errors) {
    super(message, 422);
    this.errors = errors;
  }
};

// server/domain/interfaces/IJobQueue.ts
var QueueBackpressureError = class extends AppError {
  constructor(message, statusCode = 503, retryAfterSec = 10) {
    super(message, statusCode);
    this.retryAfterSec = retryAfterSec;
    this.name = "QueueBackpressureError";
  }
};

// server/infrastructure/resilience/CircuitBreaker.ts
init_observability();
var CircuitOpenError = class extends Error {
  constructor(circuitName, retryAfterMs) {
    super(`Circuit breaker "${circuitName}" is open; failing fast for ${Math.ceil(retryAfterMs / 1e3)}s`);
    this.circuitName = circuitName;
    this.retryAfterMs = retryAfterMs;
    this.statusCode = 503;
    this.code = "CIRCUIT_OPEN";
    this.name = "CircuitOpenError";
  }
};
var CircuitBreaker = class {
  constructor(name, options2 = {}) {
    this.name = name;
    this.state = "closed";
    this.consecutiveFailures = 0;
    this.openedAt = null;
    this.halfOpenProbes = 0;
    this.failureThreshold = Math.max(1, options2.failureThreshold ?? 5);
    this.resetTimeoutMs = Math.max(50, options2.resetTimeoutMs ?? 3e4);
    this.halfOpenMaxProbes = Math.max(1, options2.halfOpenMaxProbes ?? 1);
    this.isFailure = options2.isFailure ?? (() => true);
  }
  getState() {
    if (this.state === "open" && this.openedAt !== null) {
      if (Date.now() - this.openedAt >= this.resetTimeoutMs) {
        this.state = "half-open";
        this.halfOpenProbes = 0;
      }
    }
    return this.state;
  }
  snapshot() {
    return {
      name: this.name,
      state: this.getState(),
      consecutiveFailures: this.consecutiveFailures,
      openedAt: this.openedAt,
      halfOpenProbes: this.halfOpenProbes
    };
  }
  reset() {
    this.state = "closed";
    this.consecutiveFailures = 0;
    this.openedAt = null;
    this.halfOpenProbes = 0;
  }
  async execute(fn) {
    const current = this.getState();
    if (current === "open") {
      const elapsed = this.openedAt ? Date.now() - this.openedAt : 0;
      const retryAfterMs = Math.max(0, this.resetTimeoutMs - elapsed);
      throw new CircuitOpenError(this.name, retryAfterMs);
    }
    if (current === "half-open") {
      if (this.halfOpenProbes >= this.halfOpenMaxProbes) {
        throw new CircuitOpenError(this.name, 1e3);
      }
      this.halfOpenProbes += 1;
    }
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      if (this.isFailure(err)) {
        this.onFailure(err);
      } else if (current === "half-open") {
        this.halfOpenProbes = Math.max(0, this.halfOpenProbes - 1);
      }
      throw err;
    }
  }
  onSuccess() {
    if (this.state !== "closed") {
      logger.info("[circuit-breaker] recovered and closed", { circuit: this.name });
    }
    this.state = "closed";
    this.consecutiveFailures = 0;
    this.openedAt = null;
    this.halfOpenProbes = 0;
  }
  onFailure(err) {
    this.consecutiveFailures += 1;
    if (this.state === "half-open" || this.consecutiveFailures >= this.failureThreshold) {
      const prevState = this.state;
      this.state = "open";
      this.openedAt = Date.now();
      this.halfOpenProbes = 0;
      if (prevState !== "open") {
        logger.warn("[circuit-breaker] opened", {
          circuit: this.name,
          consecutiveFailures: this.consecutiveFailures,
          resetTimeoutMs: this.resetTimeoutMs,
          error: err instanceof Error ? err.message : String(err)
        });
      }
    }
  }
};
var Semaphore = class {
  constructor(maxConcurrent) {
    this.maxConcurrent = maxConcurrent;
    this.active = 0;
    this.waiters = [];
    if (maxConcurrent < 1) throw new Error("Semaphore maxConcurrent must be >= 1");
  }
  async run(fn) {
    if (this.active >= this.maxConcurrent) {
      await new Promise((resolve) => this.waiters.push(resolve));
    }
    this.active += 1;
    try {
      return await fn();
    } finally {
      this.active -= 1;
      const next = this.waiters.shift();
      if (next) next();
    }
  }
  get inUse() {
    return this.active;
  }
  get queued() {
    return this.waiters.length;
  }
};
var breakerRegistry = /* @__PURE__ */ new Map();
function getOrCreateCircuitBreaker(name, options2) {
  let b = breakerRegistry.get(name);
  if (!b) {
    b = new CircuitBreaker(name, options2);
    breakerRegistry.set(name, b);
  }
  return b;
}
function getCircuitBreakerSnapshots() {
  return Array.from(breakerRegistry.values()).map((b) => b.snapshot());
}

// server/api/middleware/errorHandler.ts
init_observability();
init_config();
import { StatusCodes } from "http-status-codes";
var errorHandler = (err, _req, res, _next) => {
  const traceId = _req.traceId || _req.requestId;
  if (err instanceof ValidationException) {
    logger.warn("[http] validation error", { message: err.message, traceId });
    res.status(err.statusCode).json({
      error: "Validation Error",
      message: err.message,
      details: err.errors
    });
    return;
  }
  if (err instanceof QueueBackpressureError) {
    res.setHeader("Retry-After", String(err.retryAfterSec));
    logger.warn("[http] queue backpressure", { status: err.statusCode, message: err.message, traceId });
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      retryAfterSec: err.retryAfterSec
    });
    return;
  }
  if (err instanceof CircuitOpenError) {
    const retryAfterSec = Math.max(1, Math.ceil(err.retryAfterMs / 1e3));
    res.setHeader("Retry-After", String(retryAfterSec));
    logger.warn("[http] circuit breaker open", { circuit: err.circuitName, retryAfterSec, traceId });
    res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
      error: "Service Unavailable",
      code: err.code,
      message: "Upstream dependency temporarily unavailable; please retry shortly.",
      retryAfterSec,
      traceId
    });
    return;
  }
  if (err instanceof AppError) {
    logger.warn("[http] operational error", { name: err.name, status: err.statusCode, message: err.message, traceId });
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message
    });
    return;
  }
  reportError(err, {
    url: _req.url,
    method: _req.method,
    requestId: _req.requestId,
    traceId
  });
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: "Internal Server Error",
    message: NODE_ENV === "development" ? err.message : "Something went wrong",
    traceId
  });
};

// server/api/middleware/requestId.ts
init_observability();
init_telemetry();
import crypto2 from "crypto";
var requestId = (req, res, next) => {
  const parsedW3c = parseTraceparent(req.headers["traceparent"]);
  const incomingReqId = req.headers["x-request-id"];
  const incomingTraceId = req.headers["x-trace-id"];
  const id = incomingReqId || crypto2.randomUUID();
  const traceId = parsedW3c?.traceId || (incomingTraceId ? incomingTraceId : incomingReqId ? incomingReqId : generateTraceId());
  const spanId = generateSpanId();
  req.requestId = id;
  req.traceId = traceId;
  req.spanId = spanId;
  res.setHeader("x-request-id", id);
  res.setHeader("x-trace-id", traceId);
  res.setHeader("traceparent", formatTraceparent(normalizeHexTraceId(traceId), spanId, parsedW3c?.sampled ?? true));
  runWithTraceContext({ traceId, requestId: id, spanId, parentSpanId: parsedW3c?.parentSpanId }, () => {
    next();
  });
};

// server/app.ts
init_observability();

// server/api/middleware/authenticate.ts
init_config();
import jwt from "jsonwebtoken";
var authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.access ?? req.cookies?.token;
    let token;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else if (cookieToken) {
      token = cookieToken;
    }
    if (!token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.purpose) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    req.user = payload;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: "Unauthorized" });
    } else {
      next(error);
    }
  }
};

// server/api/middleware/requireActiveUser.ts
function createRequireActiveUser(userRepository2) {
  return async function requireActiveUser11(req, res, next) {
    try {
      const authReq = req;
      if (!authReq.user) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }
      const user = await userRepository2.findById(authReq.user.userId);
      if (!user) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }
      if (!user.isActive) {
        res.status(403).json({ message: "Forbidden: Account is disabled" });
        return;
      }
      authReq.account = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

// server/api/middleware/authorize.ts
var authorizeAdmin = (req, res, next) => {
  const authReq = req;
  const role = authReq.account?.role ?? authReq.user?.role;
  if (!role || role !== "admin") {
    res.status(403).json({ message: "Forbidden: Admin access required" });
    return;
  }
  next();
};

// server/infrastructure/repositories/SharedUserRepository.ts
init_config();

// server/domain/entities/User.ts
var User = class _User {
  constructor(id, name, email, password, createdAt, isActive = true, role = "user", failedLoginAttempts = 0, lockedUntil = null, orgId = "default", emailVerifiedAt = null) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.createdAt = createdAt;
    this.isActive = isActive;
    this.role = role;
    this.failedLoginAttempts = failedLoginAttempts;
    this.lockedUntil = lockedUntil;
    this.orgId = orgId;
    this.emailVerifiedAt = emailVerifiedAt;
    if (role !== "admin" && role !== "user") {
      throw new Error(`Invalid role: ${role}. Must be 'admin' or 'user'`);
    }
  }
  static {
    // DOMAIN INVARIANTS:
    // - `password` is ALWAYS a bcrypt hash here; plaintext never touches the
    //   entity (hashing happens in `create()`/`hashPassword()` before storage).
    // - `failedLoginAttempts`/`lockedUntil` are the brute-force throttle state
    //   machine: N failures -> lock until T. `isLocked()` is a pure query;
    //   expired lock clearing is handled via `clearExpiredLock()`.
    // - `isActive=false` means administratively disabled: login refuses it and
    //   `requireActiveUser` rejects its tokens. The entity itself stays dumb —
    //   enforcement lives in services/middleware, not in field setters.
    // - TENANCY: `orgId` is the user's workspace. Identity (email) is global so
    //   login needs no tenant hint; authorization/data access is org-scoped.
    // - `emailVerifiedAt=null` means unverified. Verification is enforced
    //   opt-in via `requireVerified` (not on login) so legacy accounts and the
    //   invite flow never hard-lock during rollout.
    this.defaultHasher = null;
  }
  /** Sets the default password hasher port implementation from the composition root. */
  static setDefaultHasher(hasher) {
    _User.defaultHasher = hasher;
  }
  static getHasher(hasher) {
    const active = hasher ?? _User.defaultHasher;
    if (!active) {
      throw new Error(
        "IPasswordHasher port not configured. Either pass a hasher argument or call User.setDefaultHasher() in composition root."
      );
    }
    return active;
  }
  static async create(name, email, password, role = "user", hasher) {
    const activeHasher = _User.getHasher(hasher);
    const hashedPassword = await activeHasher.hash(password);
    const id = globalThis.crypto.randomUUID();
    return new _User(id, name, email, hashedPassword, /* @__PURE__ */ new Date(), true, role);
  }
  get isVerified() {
    return this.emailVerifiedAt !== null;
  }
  markVerified() {
    this.emailVerifiedAt = /* @__PURE__ */ new Date();
  }
  static async hashPassword(password, hasher) {
    return _User.getHasher(hasher).hash(password);
  }
  async comparePassword(password, hasher) {
    return _User.getHasher(hasher).compare(password, this.password);
  }
  changeName(newName) {
    if (newName.length < 3) {
      throw new Error("Name must be at least 3 characters long");
    }
    this.name = newName;
  }
  toggleActiveStatus() {
    this.isActive = !this.isActive;
  }
  /** Pure query: checks if the user account is locked at the given timestamp. */
  isLocked(at = /* @__PURE__ */ new Date()) {
    if (!this.lockedUntil) return false;
    return at <= this.lockedUntil;
  }
  /** Command: clears expired lock state. Returns true if an expired lock was cleared. */
  clearExpiredLock(at = /* @__PURE__ */ new Date()) {
    if (this.lockedUntil && at > this.lockedUntil) {
      this.lockedUntil = null;
      this.failedLoginAttempts = 0;
      return true;
    }
    return false;
  }
  recordFailedAttempt() {
    this.failedLoginAttempts++;
    if (this.failedLoginAttempts >= 5) {
      this.lockedUntil = new Date(Date.now() + 15 * 60 * 1e3);
    }
  }
  resetFailedAttempts() {
    this.failedLoginAttempts = 0;
    this.lockedUntil = null;
  }
};

// server/domain/entities/Organization.ts
var Organization = class {
  constructor(id, name, slug, plan = "free", status = "active", createdAt = /* @__PURE__ */ new Date()) {
    this.id = id;
    this.name = name;
    this.slug = slug;
    this.plan = plan;
    this.status = status;
    this.createdAt = createdAt;
  }
};

// server/domain/entities/Subscription.ts
var ACTIVE_SUBSCRIPTION = ["trialing", "active"];
var Subscription = class {
  // BILLING LIFECYCLE: `provider`/`providerRef` (subscription id) and
  // `customerRef` (Stripe customer id) are written ONLY by the provider
  // webhook via BillingService — app code never invents billing state.
  // `graceUntil` implements dunning: a failed payment flips status to
  // past_due but access continues until the grace expires (see hasAccess).
  constructor(orgId, plan = "free", status = "trialing", provider = "manual", providerRef = null, currentPeriodEnd = null, createdAt = /* @__PURE__ */ new Date(), updatedAt = /* @__PURE__ */ new Date(), customerRef = null, graceUntil = null, seats = 5) {
    this.orgId = orgId;
    this.plan = plan;
    this.status = status;
    this.provider = provider;
    this.providerRef = providerRef;
    this.currentPeriodEnd = currentPeriodEnd;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.customerRef = customerRef;
    this.graceUntil = graceUntil;
    this.seats = seats;
  }
  isActive() {
    return ACTIVE_SUBSCRIPTION.includes(this.status);
  }
  /** Enforcement entry point (used by requirePlan): active plans pass, plus
   * past_due inside its dunning grace. Everything else is denied. */
  hasAccess() {
    if (this.isActive()) return true;
    if (this.status === "past_due" && this.graceUntil && this.graceUntil.getTime() > Date.now()) {
      return true;
    }
    return false;
  }
};

// server/domain/entities/Membership.ts
var Membership = class _Membership {
  constructor(id, userId, orgId, role, createdAt) {
    this.id = id;
    this.userId = userId;
    this.orgId = orgId;
    this.role = role;
    this.createdAt = createdAt;
    if (role !== "admin" && role !== "user") {
      throw new Error(`Invalid membership role: ${role}. Must be 'admin' or 'user'`);
    }
  }
  static create(userId, orgId, role = "user") {
    const id = globalThis.crypto.randomUUID();
    return new _Membership(id, userId, orgId, role, /* @__PURE__ */ new Date());
  }
  promoteToAdmin() {
    this.role = "admin";
  }
  demoteToUser() {
    this.role = "user";
  }
  isAdmin() {
    return this.role === "admin";
  }
};

// server/domain/exceptions/BusinessException.ts
var BusinessException = class extends AppError {
  constructor(message) {
    super(message, 400);
  }
};

// server/domain/exceptions/NotFoundException.ts
var NotFoundException = class extends AppError {
  constructor(message) {
    super(message, 404);
  }
};

// server/domain/entities/TwoFactorAuth.ts
var TwoFactorAuth = class _TwoFactorAuth {
  constructor(userId, secret, isEnabled, recoveryCodes, createdAt = /* @__PURE__ */ new Date(), updatedAt = /* @__PURE__ */ new Date()) {
    this.userId = userId;
    this.secret = secret;
    this.isEnabled = isEnabled;
    this.recoveryCodes = recoveryCodes;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
  static create(userId, secret, recoveryCodes) {
    const now9 = /* @__PURE__ */ new Date();
    return new _TwoFactorAuth(userId, secret, false, recoveryCodes, now9, now9);
  }
};

// server/domain/services/AuthService.ts
var AuthService = class _AuthService {
  constructor(userRepository2, orgRepository2, subscriptionRepository2, tokenStore2, tokenService2, membershipRepository4, twoFactorRepository2, totpService2, refreshTokenTtlDays = 30) {
    this.userRepository = userRepository2;
    this.orgRepository = orgRepository2;
    this.subscriptionRepository = subscriptionRepository2;
    this.tokenStore = tokenStore2;
    this.membershipRepository = membershipRepository4;
    this.twoFactorRepository = twoFactorRepository2;
    this.totpService = totpService2;
    // Tracks consumed MFA challenge token hashes to prevent replay within TTL
    this.consumedMfaTokens = /* @__PURE__ */ new Map();
    // In-flight refresh rotation guard to prevent concurrent double-rotation races
    this.activeRefreshes = /* @__PURE__ */ new Set();
    const activeTokenService = tokenService2 ?? _AuthService.defaultTokenService;
    if (!activeTokenService) {
      throw new Error(
        "ITokenService port not configured. Either pass tokenService to constructor or call AuthService.setDefaultTokenService() in composition root."
      );
    }
    this.tokenService = activeTokenService;
    this.refreshTokenTtlDays = refreshTokenTtlDays;
  }
  static {
    this.defaultTokenService = null;
  }
  /** Sets the default token service port implementation from the composition root. */
  static setDefaultTokenService(service) {
    _AuthService.defaultTokenService = service;
  }
  // -- registration -------------------------------------------------------
  // REGISTRATION INVARIANT (security-critical): the very first account in an
  // empty store becomes instance 'admin' (bootstrap), every later one is
  // 'user'. No `role` input exists — accepting one would allow self-promotion.
  // SAAS: every registration ALSO bootstraps a personal Organization +
  // (free/trialing) Subscription row, so billing/enforcement always has a
  // row to read. Invited users skip this (they join the inviter's org).
  async register(name, email, password) {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new BusinessException("User with this email already exists");
    }
    const hasUsers = await this.userRepository.hasUsers();
    const role = !hasUsers ? "admin" : "user";
    const org = new Organization(globalThis.crypto.randomUUID(), `${name}'s workspace`, this.tokenService.slugify(name));
    await this.orgRepository.save(org);
    await this.subscriptionRepository.save(new Subscription(org.id, "free", "trialing"));
    const user = await User.create(name, email, password, role);
    user.orgId = org.id;
    await this.userRepository.save(user);
    if (this.membershipRepository) {
      await this.membershipRepository.save(Membership.create(user.id, org.id, role === "admin" ? "admin" : "user"));
    }
    const tokens = await this.issueSession(user.id, user);
    const verifyToken = await this.mintAuthToken(user.id, "verify", 24 * 36e5, {});
    return { user, org, tokens, verifyToken };
  }
  // -- login ---------------------------------------------------------------
  // LOGIN LIFECYCLE: active? -> locked? -> password? Failures persist via
  // `recordFailedAttempt()` (5 strikes = 15-min lock) — account-level throttle
  // on top of the IP + per-account rate limiters on the route. Success resets
  // the counter and mints a fresh session pair. Unverified users MAY log in
  // (verification is enforced opt-in via `requireVerified`, not here) so
  // rollout never hard-locks existing accounts.
  async login(email, password, ip) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new BusinessException("Invalid email or password");
    }
    if (!user.isActive) {
      throw new BusinessException("Account is disabled");
    }
    if (user.clearExpiredLock()) {
      await this.userRepository.save(user);
    }
    if (user.isLocked()) {
      const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 6e4);
      throw new BusinessException(`Account is locked. Try again in ${minutes} minutes`);
    }
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      user.recordFailedAttempt();
      await this.userRepository.save(user);
      throw new BusinessException("Invalid email or password");
    }
    user.resetFailedAttempts();
    await this.userRepository.save(user);
    if (this.twoFactorRepository) {
      const twoFactor = await this.twoFactorRepository.findByUserId(user.id);
      if (twoFactor && twoFactor.isEnabled) {
        const mfaToken = this.tokenService.signAccessToken({
          userId: user.id,
          email: user.email,
          role: user.role,
          orgId: user.orgId,
          purpose: "mfa"
        });
        return { mfaRequired: true, mfaToken };
      }
    }
    const org = await this.ensureOrg(user);
    const tokens = await this.issueSession(user.id, user, ip);
    return { user, org, tokens };
  }
  // -- two-factor authentication (2FA / TOTP) ------------------------------
  async setup2Fa(userId) {
    if (!this.twoFactorRepository || !this.totpService) {
      throw new BusinessException("Two-factor authentication is not configured");
    }
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    const existing = await this.twoFactorRepository.findByUserId(userId);
    if (existing && existing.isEnabled) {
      throw new BusinessException("Two-factor authentication is already enabled");
    }
    const secret = this.totpService.generateSecret();
    const uri = this.totpService.generateTotpUri(user.email, "SaaS Architecture", secret);
    const { plain, hashed } = this.totpService.generateRecoveryCodes();
    const record = TwoFactorAuth.create(userId, secret, hashed);
    await this.twoFactorRepository.save(record);
    return { secret, uri, recoveryCodes: plain };
  }
  async enable2Fa(userId, code) {
    if (!this.twoFactorRepository || !this.totpService) {
      throw new BusinessException("Two-factor authentication is not configured");
    }
    const record = await this.twoFactorRepository.findByUserId(userId);
    if (!record) {
      throw new BusinessException("Please set up two-factor authentication before enabling");
    }
    if (record.isEnabled) {
      throw new BusinessException("Two-factor authentication is already enabled");
    }
    const isValid = this.totpService.verifyToken(record.secret, code);
    if (!isValid) {
      throw new BusinessException("Invalid verification code");
    }
    record.isEnabled = true;
    record.updatedAt = /* @__PURE__ */ new Date();
    await this.twoFactorRepository.save(record);
  }
  async disable2Fa(userId, password, code) {
    if (!this.twoFactorRepository || !this.totpService) {
      throw new BusinessException("Two-factor authentication is not configured");
    }
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      throw new BusinessException("Invalid password");
    }
    const record = await this.twoFactorRepository.findByUserId(userId);
    if (!record || !record.isEnabled) {
      throw new BusinessException("Two-factor authentication is not enabled");
    }
    const isTotpValid = this.totpService.verifyToken(record.secret, code);
    let isRecoveryValid = false;
    if (!isTotpValid) {
      const rec = this.totpService.verifyRecoveryCode(code, record.recoveryCodes);
      isRecoveryValid = rec.valid;
    }
    if (!isTotpValid && !isRecoveryValid) {
      throw new BusinessException("Invalid verification or recovery code");
    }
    await this.twoFactorRepository.delete(userId);
  }
  async verify2Fa(mfaToken, code, ip) {
    if (!this.twoFactorRepository || !this.totpService) {
      throw new BusinessException("Two-factor authentication is not configured");
    }
    let payload;
    try {
      payload = this.tokenService.verifyAccessToken(mfaToken);
    } catch {
      throw new BusinessException("Invalid or expired 2FA session");
    }
    if (payload.purpose !== "mfa" || !payload.userId) {
      throw new BusinessException("Invalid 2FA session");
    }
    const mfaHash = this.tokenService.hashToken(mfaToken);
    const nowMs = Date.now();
    if (this.consumedMfaTokens.size > 500) {
      for (const [k, exp] of this.consumedMfaTokens) {
        if (exp <= nowMs) this.consumedMfaTokens.delete(k);
      }
    }
    if (this.consumedMfaTokens.has(mfaHash)) {
      throw new BusinessException("2FA challenge has already been used");
    }
    const user = await this.userRepository.findById(payload.userId);
    if (!user || !user.isActive) {
      throw new BusinessException("User not found or account is disabled");
    }
    if (user.isLocked()) {
      const minutes = Math.ceil((user.lockedUntil.getTime() - nowMs) / 6e4);
      throw new BusinessException(`Account is locked. Try again in ${minutes} minutes`);
    }
    const record = await this.twoFactorRepository.findByUserId(user.id);
    if (!record || !record.isEnabled) {
      throw new BusinessException("Two-factor authentication is not enabled");
    }
    let isValid = this.totpService.verifyToken(record.secret, code);
    if (!isValid) {
      const rec = this.totpService.verifyRecoveryCode(code, record.recoveryCodes);
      if (rec.valid) {
        isValid = true;
        record.recoveryCodes = rec.remainingHashed;
        record.updatedAt = /* @__PURE__ */ new Date();
        await this.twoFactorRepository.save(record);
      }
    }
    if (!isValid) {
      user.recordFailedAttempt();
      await this.userRepository.save(user);
      throw new BusinessException("Invalid two-factor code or recovery code");
    }
    this.consumedMfaTokens.set(mfaHash, nowMs + 15 * 6e4);
    user.resetFailedAttempts();
    await this.userRepository.save(user);
    const org = await this.ensureOrg(user);
    const tokens = await this.issueSession(user.id, user, ip);
    return { user, org, tokens };
  }
  // -- refresh rotation ----------------------------------------------------
  // REUSE DETECTION: each refresh use revokes the old row and links the
  // replacement. Presenting an already-revoked token means it was stolen
  // (the legitimate client moved on) -> revoke the WHOLE chain immediately.
  async refreshSession(refreshToken, ip) {
    const tokenHash = this.tokenService.hashToken(refreshToken);
    if (this.activeRefreshes.has(tokenHash)) {
      throw new BusinessException("Session refresh already in progress");
    }
    this.activeRefreshes.add(tokenHash);
    try {
      const row = await this.tokenStore.findRefreshByHash(tokenHash);
      if (!row) throw new BusinessException("Invalid session");
      if (row.expiresAt.getTime() < Date.now()) throw new BusinessException("Session expired");
      if (row.revokedAt) {
        if (row.replacedBy) {
          await this.tokenStore.revokeAllForUser(row.userId);
          throw new BusinessException("Session compromised. All sessions revoked \u2014 please log in again.");
        }
        throw new BusinessException("Invalid session");
      }
      const user = await this.userRepository.findById(row.userId);
      if (!user) throw new BusinessException("Invalid session");
      if (!user.isActive) throw new BusinessException("Account is disabled");
      const tokens = await this.issueSession(user.id, user, ip);
      const next = await this.tokenStore.findRefreshByHash(this.tokenService.hashToken(tokens.refresh));
      await this.tokenStore.revokeRefresh(row.id, next?.id ?? null);
      const org = await this.ensureOrg(user);
      return { user, org, tokens };
    } finally {
      this.activeRefreshes.delete(tokenHash);
    }
  }
  /** Idempotent: revoking an unknown/absent token still succeeds. */
  async logout(refreshToken) {
    if (!refreshToken) return;
    const row = await this.tokenStore.findRefreshByHash(this.tokenService.hashToken(refreshToken));
    if (row && !row.revokedAt) await this.tokenStore.revokeRefresh(row.id);
  }
  /** Credential change / compromise response: kills every session at once. */
  async revokeAllSessions(userId) {
    return this.tokenStore.revokeAllForUser(userId);
  }
  // -- email verification ---------------------------------------------------
  // Enumeration-safe: returns null (controller still answers 200) when there
  // is nothing to do, so attackers can't probe which emails are registered.
  async requestEmailVerification(email) {
    const user = await this.userRepository.findByEmail(email);
    if (!user || user.isVerified) return null;
    return this.mintAuthToken(user.id, "verify", 24 * 36e5, {});
  }
  async verifyEmail(token) {
    const row = await this.tokenStore.consumeAuthToken(this.tokenService.hashToken(token), "verify");
    if (!row || !row.userId) throw new BusinessException("Invalid or expired verification link");
    const user = await this.userRepository.findById(row.userId);
    if (!user) throw new NotFoundException("User not found");
    user.markVerified();
    await this.userRepository.save(user);
    return user;
  }
  // -- password reset --------------------------------------------------------
  async requestPasswordReset(email) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) return null;
    return this.mintAuthToken(user.id, "reset", 36e5, {});
  }
  // CREDENTIAL CHANGE = session kill: all refresh tokens die with the old
  // password, and the lockout counter resets (owner proved email ownership).
  async resetPassword(token, newPassword) {
    const row = await this.tokenStore.consumeAuthToken(this.tokenService.hashToken(token), "reset");
    if (!row || !row.userId) throw new BusinessException("Invalid or expired reset link");
    const user = await this.userRepository.findById(row.userId);
    if (!user) throw new NotFoundException("User not found");
    user.password = await User.hashPassword(newPassword);
    user.resetFailedAttempts();
    await this.userRepository.save(user);
    await this.tokenStore.revokeAllForUser(user.id);
    return user;
  }
  // -- invites (admin adds user to THEIR org) --------------------------------
  // Creates a login-disabled account (random unusable password) + single-use
  // invite token. `acceptInvite` sets the real password and verifies the
  // email in one step. Email delivery is the API layer's job (job queue).
  async createInvite(name, email, orgId) {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) throw new BusinessException("User with this email already exists");
    const org = await this.orgRepository.findById(orgId);
    if (!org) throw new NotFoundException("Organization not found");
    const user = await User.create(name, email, this.tokenService.generateRandomToken(24), "user");
    user.orgId = orgId;
    await this.userRepository.save(user);
    const inviteToken = await this.mintAuthToken(user.id, "invite", 7 * 864e5, { orgId, email });
    return { user, inviteToken };
  }
  async acceptInvite(token, password, name) {
    const row = await this.tokenStore.consumeAuthToken(this.tokenService.hashToken(token), "invite");
    if (!row || !row.userId) throw new BusinessException("Invalid or expired invite link");
    const user = await this.userRepository.findById(row.userId);
    if (!user) throw new NotFoundException("User not found");
    if (name && name.trim().length >= 3) user.name = name.trim();
    user.password = await User.hashPassword(password);
    user.markVerified();
    user.resetFailedAttempts();
    await this.userRepository.save(user);
    const org = await this.ensureOrg(user);
    if (this.membershipRepository) {
      const existingMem = await this.membershipRepository.findByUserAndOrg(user.id, org.id);
      if (!existingMem) {
        await this.membershipRepository.save(Membership.create(user.id, org.id, user.role));
      }
    }
    const tokens = await this.issueSession(user.id, user);
    return { user, org, tokens };
  }
  // -- session primitives -----------------------------------------------------
  async issueSession(userId, user, ip) {
    const account = user ?? await this.userRepository.findById(userId);
    if (!account) throw new NotFoundException("User not found");
    const payload = { userId: account.id, email: account.email, role: account.role, orgId: account.orgId };
    const access = this.tokenService.signAccessToken(payload);
    const refresh = this.tokenService.generateRandomToken();
    await this.tokenStore.createRefresh({
      userId: account.id,
      tokenHash: this.tokenService.hashToken(refresh),
      expiresAt: new Date(Date.now() + this.refreshTokenTtlDays * 864e5),
      ip
    });
    return { access, refresh };
  }
  /** Verifies a short-lived ACCESS token (used by middleware + tests). */
  verifyToken(token) {
    try {
      const payload = this.tokenService.verifyAccessToken(token);
      return payload;
    } catch {
      throw new BusinessException("Invalid or expired token");
    }
  }
  async getUserById(id) {
    return this.userRepository.findById(id);
  }
  // -- internals ---------------------------------------------------------------
  async mintAuthToken(userId, type, ttlMs, meta) {
    const token = this.tokenService.generateRandomToken();
    await this.tokenStore.createAuthToken({
      userId,
      type,
      tokenHash: this.tokenService.hashToken(token),
      expiresAt: new Date(Date.now() + ttlMs),
      meta
    });
    return token;
  }
  /** Self-heal: legacy/imported users predating orgs get a personal org. */
  async ensureOrg(user) {
    const existing = await this.orgRepository.findById(user.orgId);
    if (existing) {
      if (this.membershipRepository) {
        const existingMem = await this.membershipRepository.findByUserAndOrg(user.id, existing.id);
        if (!existingMem) {
          await this.membershipRepository.save(Membership.create(user.id, existing.id, user.role));
        }
      }
      return existing;
    }
    const org = new Organization(globalThis.crypto.randomUUID(), `${user.name}'s workspace`, this.tokenService.slugify(user.name));
    await this.orgRepository.save(org);
    await this.subscriptionRepository.save(new Subscription(org.id, "free", "trialing"));
    user.orgId = org.id;
    await this.userRepository.save(user);
    if (this.membershipRepository) {
      await this.membershipRepository.save(Membership.create(user.id, org.id, user.role));
    }
    return org;
  }
};

// server/domain/services/ProfileService.ts
var ProfileService = class _ProfileService {
  // `tokenStore`, `jobQueue`, and `complianceRepository` are optional for backward compatibility
  constructor(userRepository2, tokenStore2, jobQueue2, complianceRepository2) {
    this.userRepository = userRepository2;
    this.tokenStore = tokenStore2;
    this.jobQueue = jobQueue2;
    this.complianceRepository = complianceRepository2;
  }
  static {
    this.defaultComplianceRepository = null;
  }
  static setDefaultComplianceRepository(repo) {
    _ProfileService.defaultComplianceRepository = repo;
  }
  get activeComplianceRepository() {
    return this.complianceRepository ?? _ProfileService.defaultComplianceRepository;
  }
  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user;
  }
  async updateProfile(userId, updates) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (updates.email && updates.email !== user.email) {
      const existingUser = await this.userRepository.findByEmail(updates.email);
      if (existingUser && existingUser.id !== userId) {
        throw new BusinessException("Email already in use");
      }
      user.email = updates.email;
      user.emailVerifiedAt = null;
    }
    if (updates.name) {
      user.name = updates.name;
    }
    await this.userRepository.save(user);
    return user;
  }
  async deleteAccount(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (user.role === "admin") {
      const orgUsers = await this.userRepository.findAllByOrg(user.orgId);
      const otherMembers = orgUsers.filter((u) => u.id !== userId);
      const otherAdmins = otherMembers.filter((u) => u.role === "admin" && u.isActive);
      if (otherMembers.length > 0 && otherAdmins.length === 0) {
        throw new BusinessException("Cannot delete account: you are the sole admin of this workspace. Promote another member first.");
      }
    }
    await this.userRepository.delete(userId);
  }
  async changePassword(userId, currentPassword, newPassword) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      throw new BusinessException("Current password is incorrect");
    }
    user.password = await User.hashPassword(newPassword);
    await this.userRepository.save(user);
    if (this.tokenStore) {
      await this.tokenStore.revokeAllForUser(userId);
    }
  }
  async exportUserData(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    const compliance = this.activeComplianceRepository;
    const snapshot = compliance ? await compliance.collectUserExport(userId, user.orgId) : { org: null, subs: null, keys: [], audit: [] };
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null
      },
      org: snapshot.org,
      subs: snapshot.subs,
      keys: snapshot.keys,
      audit: snapshot.audit
    };
  }
  async purgeAccount(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (user.role === "admin") {
      const orgUsers = await this.userRepository.findAllByOrg(user.orgId);
      const otherMembers = orgUsers.filter((u) => u.id !== userId);
      const otherAdmins = otherMembers.filter((u) => u.role === "admin" && u.isActive);
      if (otherMembers.length > 0 && otherAdmins.length === 0) {
        throw new BusinessException("Cannot purge account: you are the sole admin of this workspace. Promote another member first.");
      }
    }
    const now9 = /* @__PURE__ */ new Date();
    const purgeDueAt = new Date(now9.getTime() + 30 * 24 * 60 * 60 * 1e3);
    const compliance = this.activeComplianceRepository;
    const softDeleted = compliance ? await compliance.softDeleteUser(userId, now9, purgeDueAt) : false;
    if (!softDeleted) {
      user.isActive = false;
      await this.userRepository.save(user);
    }
    if (compliance) {
      await compliance.revokeUserTokens(userId);
    }
    if (this.tokenStore) {
      await this.tokenStore.revokeAllForUser(userId);
    }
    if (compliance) {
      await compliance.anonymizeUserAuditLogs(userId, user.email);
    }
    if (this.jobQueue) {
      await this.jobQueue.enqueue("user.purge", { userId }, { runAt: purgeDueAt });
    }
    return { purgeDueAt: purgeDueAt.toISOString() };
  }
};

// server/infrastructure/modules/authModule.ts
init_config();

// server/infrastructure/database.ts
init_config();
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
function resolvePath() {
  if (IS_TEST) return ":memory:";
  if (DB_PATH) return path.resolve(DB_PATH);
  const baseDataDir = DATA_DIR ? path.resolve(DATA_DIR) : path.resolve(process.cwd(), "data");
  return path.join(baseDataDir, "app.db");
}
var dbPath = resolvePath();
if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}
var db = new Database(dbPath);
if (dbPath !== ":memory:") {
  db.pragma("journal_mode = WAL");
}
db.pragma("foreign_keys = ON");
db.pragma(`busy_timeout = ${SQLITE_BUSY_TIMEOUT_MS}`);

// server/infrastructure/repositories/SqliteUserRepository.ts
function toEntity(r) {
  return new User(
    r.id,
    r.name,
    r.email,
    r.password,
    new Date(r.created_at),
    r.is_active === 1,
    r.role,
    r.failed_attempts ?? 0,
    r.locked_until ? new Date(r.locked_until) : null,
    r.org_id,
    r.email_verified_at ? new Date(r.email_verified_at) : null
  );
}
var SqliteUserRepository = class {
  async findById(id) {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    return row ? toEntity(row) : null;
  }
  async findByEmail(email) {
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
    return row ? toEntity(row) : null;
  }
  async findByEmailAndOrg(email, orgId) {
    const row = db.prepare("SELECT * FROM users WHERE email = ? AND org_id = ?").get(email.toLowerCase(), orgId);
    return row ? toEntity(row) : null;
  }
  async findAllByOrg(orgId) {
    const rows = db.prepare("SELECT * FROM users WHERE org_id = ? ORDER BY created_at ASC").all(orgId);
    return rows.map(toEntity);
  }
  async save(user) {
    db.prepare(
      `INSERT INTO users (id, name, email, password, org_id, created_at, is_active, role, failed_attempts, locked_until, email_verified_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name, email=excluded.email, password=excluded.password, org_id=excluded.org_id,
         is_active=excluded.is_active, role=excluded.role, failed_attempts=excluded.failed_attempts,
         locked_until=excluded.locked_until, email_verified_at=excluded.email_verified_at`
    ).run(
      user.id,
      user.name,
      user.email.toLowerCase(),
      user.password,
      user.orgId,
      user.createdAt.toISOString(),
      user.isActive ? 1 : 0,
      user.role,
      user.failedLoginAttempts,
      user.lockedUntil?.toISOString() ?? null,
      user.emailVerifiedAt?.toISOString() ?? null
    );
  }
  async delete(id) {
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
  }
  async hasUsers() {
    const row = db.prepare("SELECT COUNT(*) AS n FROM users").get();
    return row.n > 0;
  }
};

// server/infrastructure/repositories/PgUserRepository.ts
init_pg();
function toEntity2(r) {
  return new User(
    r.id,
    r.name,
    r.email,
    r.password,
    new Date(r.created_at),
    r.is_active === true || r.is_active === 1,
    r.role,
    r.failed_attempts ?? 0,
    r.locked_until ? new Date(r.locked_until) : null,
    r.org_id,
    r.email_verified_at ? new Date(r.email_verified_at) : null
  );
}
var PgUserRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findById(id) {
    const res = await this.db.query("SELECT * FROM users WHERE id = $1", [id]);
    return res.rows[0] ? toEntity2(res.rows[0]) : null;
  }
  async findByEmail(email) {
    const res = await this.db.query("SELECT * FROM users WHERE email = $1", [email.toLowerCase()]);
    return res.rows[0] ? toEntity2(res.rows[0]) : null;
  }
  async findByEmailAndOrg(email, orgId) {
    const res = await this.db.query(
      "SELECT * FROM users WHERE email = $1 AND org_id = $2",
      [email.toLowerCase(), orgId]
    );
    return res.rows[0] ? toEntity2(res.rows[0]) : null;
  }
  async findAllByOrg(orgId) {
    const res = await this.db.query(
      "SELECT * FROM users WHERE org_id = $1 ORDER BY created_at ASC",
      [orgId]
    );
    return res.rows.map(toEntity2);
  }
  async save(user) {
    const query = `
      INSERT INTO users (id, name, email, password, org_id, created_at, is_active, role, failed_attempts, locked_until, email_verified_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT(id) DO UPDATE SET
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        password = EXCLUDED.password,
        org_id = EXCLUDED.org_id,
        is_active = EXCLUDED.is_active,
        role = EXCLUDED.role,
        failed_attempts = EXCLUDED.failed_attempts,
        locked_until = EXCLUDED.locked_until,
        email_verified_at = EXCLUDED.email_verified_at
    `;
    await this.db.query(query, [
      user.id,
      user.name,
      user.email.toLowerCase(),
      user.password,
      user.orgId,
      user.createdAt.toISOString(),
      user.isActive ? 1 : 0,
      user.role,
      user.failedLoginAttempts,
      user.lockedUntil?.toISOString() ?? null,
      user.emailVerifiedAt?.toISOString() ?? null
    ]);
  }
  async delete(id) {
    await this.db.query("DELETE FROM users WHERE id = $1", [id]);
  }
  async hasUsers() {
    const res = await this.db.query("SELECT COUNT(*) AS count FROM users");
    return Number(res.rows[0]?.count ?? 0) > 0;
  }
};

// server/infrastructure/repositories/SqliteTokenStore.ts
import crypto3 from "crypto";
function now() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function uid() {
  return crypto3.randomUUID();
}
var SqliteTokenStore = class {
  async createRefresh(input) {
    const id = uid();
    db.prepare(
      "INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked_at, replaced_by, created_at, ip) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?)"
    ).run(id, input.userId, input.tokenHash, input.expiresAt.toISOString(), now(), input.ip ?? null);
    return await this.findRefreshByHash(input.tokenHash);
  }
  async findRefreshByHash(tokenHash) {
    const r = db.prepare("SELECT * FROM refresh_tokens WHERE token_hash = ?").get(tokenHash);
    if (!r) return null;
    return {
      id: r.id,
      userId: r.user_id,
      tokenHash: r.token_hash,
      expiresAt: new Date(r.expires_at),
      revokedAt: r.revoked_at ? new Date(r.revoked_at) : null,
      replacedBy: r.replaced_by ?? null,
      createdAt: new Date(r.created_at)
    };
  }
  async revokeRefresh(id, replacedBy) {
    db.prepare("UPDATE refresh_tokens SET revoked_at = ?, replaced_by = ? WHERE id = ? AND revoked_at IS NULL").run(now(), replacedBy ?? null, id);
  }
  async revokeAllForUser(userId) {
    const res = db.prepare("UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL").run(now(), userId);
    return Number(res.changes);
  }
  async deleteExpiredRefresh(before = /* @__PURE__ */ new Date()) {
    const res = db.prepare("DELETE FROM refresh_tokens WHERE expires_at < ?").run(before.toISOString());
    return Number(res.changes);
  }
  async createAuthToken(input) {
    const id = uid();
    db.prepare(
      "INSERT INTO auth_tokens (id, user_id, type, token_hash, expires_at, used_at, created_at, meta) VALUES (?, ?, ?, ?, ?, NULL, ?, ?)"
    ).run(id, input.userId, input.type, input.tokenHash, input.expiresAt.toISOString(), now(), JSON.stringify(input.meta ?? {}));
    return {
      id,
      userId: input.userId,
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      usedAt: null,
      createdAt: /* @__PURE__ */ new Date(),
      meta: input.meta ?? {}
    };
  }
  async consumeAuthToken(tokenHash, type) {
    const r = db.prepare("SELECT * FROM auth_tokens WHERE token_hash = ? AND type = ?").get(tokenHash, type);
    if (!r) return null;
    if (r.used_at) return null;
    if (new Date(r.expires_at).getTime() < Date.now()) return null;
    const res = db.prepare("UPDATE auth_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL").run(now(), r.id);
    if (res.changes === 0) return null;
    return {
      id: r.id,
      userId: r.user_id,
      type: r.type,
      tokenHash: r.token_hash,
      expiresAt: new Date(r.expires_at),
      usedAt: /* @__PURE__ */ new Date(),
      createdAt: new Date(r.created_at),
      meta: r.meta ? JSON.parse(r.meta) : {}
    };
  }
};

// server/infrastructure/repositories/PgTokenStore.ts
init_pg();
import crypto4 from "crypto";
function now2() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function uid2() {
  return crypto4.randomUUID();
}
var PgTokenStore = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async createRefresh(input) {
    const id = uid2();
    await this.db.query(
      "INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked_at, replaced_by, created_at, ip) VALUES ($1, $2, $3, $4, NULL, NULL, $5, $6)",
      [id, input.userId, input.tokenHash, input.expiresAt.toISOString(), now2(), input.ip ?? null]
    );
    return await this.findRefreshByHash(input.tokenHash);
  }
  async findRefreshByHash(tokenHash) {
    const res = await this.db.query("SELECT * FROM refresh_tokens WHERE token_hash = $1", [tokenHash]);
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      userId: r.user_id,
      tokenHash: r.token_hash,
      expiresAt: new Date(r.expires_at),
      revokedAt: r.revoked_at ? new Date(r.revoked_at) : null,
      replacedBy: r.replaced_by ?? null,
      createdAt: new Date(r.created_at)
    };
  }
  async revokeRefresh(id, replacedBy) {
    await this.db.query(
      "UPDATE refresh_tokens SET revoked_at = $1, replaced_by = $2 WHERE id = $3 AND revoked_at IS NULL",
      [now2(), replacedBy ?? null, id]
    );
  }
  async revokeAllForUser(userId) {
    const res = await this.db.query(
      "UPDATE refresh_tokens SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL",
      [now2(), userId]
    );
    return Number(res.rowCount ?? 0);
  }
  async deleteExpiredRefresh(before = /* @__PURE__ */ new Date()) {
    const res = await this.db.query(
      "DELETE FROM refresh_tokens WHERE expires_at < $1",
      [before.toISOString()]
    );
    return Number(res.rowCount ?? 0);
  }
  async createAuthToken(input) {
    const id = uid2();
    await this.db.query(
      "INSERT INTO auth_tokens (id, user_id, type, token_hash, expires_at, used_at, created_at, meta) VALUES ($1, $2, $3, $4, $5, NULL, $6, $7)",
      [id, input.userId, input.type, input.tokenHash, input.expiresAt.toISOString(), now2(), JSON.stringify(input.meta ?? {})]
    );
    return {
      id,
      userId: input.userId,
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      usedAt: null,
      createdAt: /* @__PURE__ */ new Date(),
      meta: input.meta ?? {}
    };
  }
  async consumeAuthToken(tokenHash, type) {
    const res = await this.db.query(
      "SELECT * FROM auth_tokens WHERE token_hash = $1 AND type = $2",
      [tokenHash, type]
    );
    const r = res.rows[0];
    if (!r) return null;
    if (r.used_at) return null;
    if (new Date(r.expires_at).getTime() < Date.now()) return null;
    const updateRes = await this.db.query(
      "UPDATE auth_tokens SET used_at = $1 WHERE id = $2 AND used_at IS NULL",
      [now2(), r.id]
    );
    if ((updateRes.rowCount ?? 0) === 0) return null;
    return {
      id: r.id,
      userId: r.user_id,
      type: r.type,
      tokenHash: r.token_hash,
      expiresAt: new Date(r.expires_at),
      usedAt: /* @__PURE__ */ new Date(),
      createdAt: new Date(r.created_at),
      meta: r.meta ? JSON.parse(r.meta) : {}
    };
  }
};

// server/infrastructure/repositories/SqliteTwoFactorRepository.ts
function toEntity3(r) {
  return new TwoFactorAuth(
    r.user_id,
    r.secret,
    r.is_enabled === 1,
    JSON.parse(r.recovery_codes),
    new Date(r.created_at),
    new Date(r.updated_at)
  );
}
var SqliteTwoFactorRepository = class {
  async findByUserId(userId) {
    const row = db.prepare("SELECT * FROM user_two_factor WHERE user_id = ?").get(userId);
    return row ? toEntity3(row) : null;
  }
  async save(twoFactor) {
    db.prepare(
      `INSERT INTO user_two_factor (user_id, secret, is_enabled, recovery_codes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         secret=excluded.secret,
         is_enabled=excluded.is_enabled,
         recovery_codes=excluded.recovery_codes,
         updated_at=excluded.updated_at`
    ).run(
      twoFactor.userId,
      twoFactor.secret,
      twoFactor.isEnabled ? 1 : 0,
      JSON.stringify(twoFactor.recoveryCodes),
      twoFactor.createdAt.toISOString(),
      twoFactor.updatedAt.toISOString()
    );
  }
  async delete(userId) {
    db.prepare("DELETE FROM user_two_factor WHERE user_id = ?").run(userId);
  }
};

// server/infrastructure/repositories/PgTwoFactorRepository.ts
init_pg();
function toEntity4(r) {
  return new TwoFactorAuth(
    r.user_id,
    r.secret,
    r.is_enabled === 1 || r.is_enabled === true,
    typeof r.recovery_codes === "string" ? JSON.parse(r.recovery_codes) : r.recovery_codes,
    new Date(r.created_at),
    new Date(r.updated_at)
  );
}
var PgTwoFactorRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findByUserId(userId) {
    const res = await this.db.query(
      "SELECT * FROM user_two_factor WHERE user_id = $1",
      [userId]
    );
    return res.rows[0] ? toEntity4(res.rows[0]) : null;
  }
  async save(twoFactor) {
    await this.db.query(
      `INSERT INTO user_two_factor (user_id, secret, is_enabled, recovery_codes, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT(user_id) DO UPDATE SET
         secret = EXCLUDED.secret,
         is_enabled = EXCLUDED.is_enabled,
         recovery_codes = EXCLUDED.recovery_codes,
         updated_at = EXCLUDED.updated_at`,
      [
        twoFactor.userId,
        twoFactor.secret,
        twoFactor.isEnabled ? 1 : 0,
        JSON.stringify(twoFactor.recoveryCodes),
        twoFactor.createdAt.toISOString(),
        twoFactor.updatedAt.toISOString()
      ]
    );
  }
  async delete(userId) {
    await this.db.query("DELETE FROM user_two_factor WHERE user_id = $1", [userId]);
  }
};

// server/domain/entities/OAuthAccount.ts
var OAuthAccount = class _OAuthAccount {
  constructor(id, userId, provider, providerSub, orgId, createdAt = /* @__PURE__ */ new Date(), updatedAt = /* @__PURE__ */ new Date()) {
    this.id = id;
    this.userId = userId;
    this.provider = provider;
    this.providerSub = providerSub;
    this.orgId = orgId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
  static create(userId, provider, providerSub, orgId) {
    return new _OAuthAccount(
      globalThis.crypto.randomUUID(),
      userId,
      provider.toLowerCase(),
      providerSub,
      orgId,
      /* @__PURE__ */ new Date(),
      /* @__PURE__ */ new Date()
    );
  }
};

// server/infrastructure/repositories/SqliteOAuthAccountRepository.ts
function toEntity5(r) {
  return new OAuthAccount(
    r.id,
    r.user_id,
    r.provider,
    r.provider_sub,
    r.org_id,
    new Date(r.created_at),
    new Date(r.updated_at)
  );
}
var SqliteOAuthAccountRepository = class {
  async findByProviderAndSub(provider, providerSub) {
    const row = db.prepare("SELECT * FROM oauth_accounts WHERE provider = ? AND provider_sub = ?").get(provider.toLowerCase(), providerSub);
    return row ? toEntity5(row) : null;
  }
  async findByUserId(userId) {
    const rows = db.prepare("SELECT * FROM oauth_accounts WHERE user_id = ? ORDER BY created_at DESC").all(userId);
    return rows.map(toEntity5);
  }
  async save(account) {
    db.prepare(
      `INSERT INTO oauth_accounts (id, user_id, provider, provider_sub, org_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(provider, provider_sub) DO UPDATE SET
         user_id=excluded.user_id,
         org_id=excluded.org_id,
         updated_at=excluded.updated_at`
    ).run(
      account.id,
      account.userId,
      account.provider.toLowerCase(),
      account.providerSub,
      account.orgId,
      account.createdAt.toISOString(),
      account.updatedAt.toISOString()
    );
  }
  async delete(id) {
    db.prepare("DELETE FROM oauth_accounts WHERE id = ?").run(id);
  }
};

// server/infrastructure/repositories/PgOAuthAccountRepository.ts
init_pg();
function toEntity6(r) {
  return new OAuthAccount(
    r.id,
    r.user_id,
    r.provider,
    r.provider_sub,
    r.org_id,
    new Date(r.created_at),
    new Date(r.updated_at)
  );
}
var PgOAuthAccountRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findByProviderAndSub(provider, providerSub) {
    const res = await this.db.query(
      "SELECT * FROM oauth_accounts WHERE provider = $1 AND provider_sub = $2",
      [provider.toLowerCase(), providerSub]
    );
    return res.rows[0] ? toEntity6(res.rows[0]) : null;
  }
  async findByUserId(userId) {
    const res = await this.db.query(
      "SELECT * FROM oauth_accounts WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return res.rows.map(toEntity6);
  }
  async save(account) {
    await this.db.query(
      `INSERT INTO oauth_accounts (id, user_id, provider, provider_sub, org_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (provider, provider_sub) DO UPDATE SET
         user_id = EXCLUDED.user_id,
         org_id = EXCLUDED.org_id,
         updated_at = EXCLUDED.updated_at`,
      [
        account.id,
        account.userId,
        account.provider.toLowerCase(),
        account.providerSub,
        account.orgId,
        account.createdAt.toISOString(),
        account.updatedAt.toISOString()
      ]
    );
  }
  async delete(id) {
    await this.db.query("DELETE FROM oauth_accounts WHERE id = $1", [id]);
  }
};

// server/domain/entities/PasskeyCredential.ts
var PasskeyCredential = class {
  constructor(id, userId, publicKey, counter, deviceType, backedUp, transports, name, createdAt = /* @__PURE__ */ new Date(), lastUsedAt = null) {
    this.id = id;
    this.userId = userId;
    this.publicKey = publicKey;
    this.counter = counter;
    this.deviceType = deviceType;
    this.backedUp = backedUp;
    this.transports = transports;
    this.name = name;
    this.createdAt = createdAt;
    this.lastUsedAt = lastUsedAt;
  }
  recordUsage(counter, backedUp = this.backedUp) {
    if (counter <= this.counter && (counter !== 0 || this.counter !== 0)) {
      throw new Error("Authenticator counter decreased; potential replay attack.");
    }
    this.counter = counter;
    this.backedUp = backedUp;
    this.lastUsedAt = /* @__PURE__ */ new Date();
  }
  rename(newName) {
    const trimmed = newName.trim();
    if (!trimmed) {
      throw new Error("Credential name cannot be empty");
    }
    this.name = trimmed;
  }
};

// server/infrastructure/repositories/SqlitePasskeyRepository.ts
function toEntity7(r) {
  return new PasskeyCredential(
    r.id,
    r.user_id,
    r.public_key,
    r.counter,
    r.device_type,
    r.backed_up === 1,
    r.transports ? JSON.parse(r.transports) : null,
    r.name,
    new Date(r.created_at),
    r.last_used_at ? new Date(r.last_used_at) : null
  );
}
var SqlitePasskeyRepository = class {
  async findById(id) {
    const row = db.prepare("SELECT * FROM passkey_credentials WHERE id = ?").get(id);
    return row ? toEntity7(row) : null;
  }
  async findByUserId(userId) {
    const rows = db.prepare("SELECT * FROM passkey_credentials WHERE user_id = ? ORDER BY created_at DESC").all(userId);
    return rows.map(toEntity7);
  }
  async save(credential) {
    db.prepare(
      `INSERT INTO passkey_credentials (id, user_id, public_key, counter, device_type, backed_up, transports, name, created_at, last_used_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         counter=excluded.counter,
         device_type=excluded.device_type,
         backed_up=excluded.backed_up,
         transports=excluded.transports,
         name=excluded.name,
         last_used_at=excluded.last_used_at`
    ).run(
      credential.id,
      credential.userId,
      credential.publicKey,
      credential.counter,
      credential.deviceType,
      credential.backedUp ? 1 : 0,
      credential.transports ? JSON.stringify(credential.transports) : null,
      credential.name,
      credential.createdAt.toISOString(),
      credential.lastUsedAt ? credential.lastUsedAt.toISOString() : null
    );
  }
  async updateCounter(id, counter, lastUsedAt = /* @__PURE__ */ new Date()) {
    db.prepare("UPDATE passkey_credentials SET counter = ?, last_used_at = ? WHERE id = ?").run(
      counter,
      lastUsedAt.toISOString(),
      id
    );
  }
  async delete(id, userId) {
    db.prepare("DELETE FROM passkey_credentials WHERE id = ? AND user_id = ?").run(id, userId);
  }
};

// server/infrastructure/repositories/PgPasskeyRepository.ts
init_pg();
function toEntity8(r) {
  return new PasskeyCredential(
    r.id,
    r.user_id,
    r.public_key,
    Number(r.counter),
    r.device_type,
    r.backed_up === 1 || r.backed_up === true,
    r.transports ? typeof r.transports === "string" ? JSON.parse(r.transports) : r.transports : null,
    r.name,
    new Date(r.created_at),
    r.last_used_at ? new Date(r.last_used_at) : null
  );
}
var PgPasskeyRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findById(id) {
    const res = await this.db.query(
      "SELECT * FROM passkey_credentials WHERE id = $1",
      [id]
    );
    return res.rows[0] ? toEntity8(res.rows[0]) : null;
  }
  async findByUserId(userId) {
    const res = await this.db.query(
      "SELECT * FROM passkey_credentials WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return res.rows.map(toEntity8);
  }
  async save(credential) {
    await this.db.query(
      `INSERT INTO passkey_credentials (id, user_id, public_key, counter, device_type, backed_up, transports, name, created_at, last_used_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT(id) DO UPDATE SET
         counter = EXCLUDED.counter,
         device_type = EXCLUDED.device_type,
         backed_up = EXCLUDED.backed_up,
         transports = EXCLUDED.transports,
         name = EXCLUDED.name,
         last_used_at = EXCLUDED.last_used_at`,
      [
        credential.id,
        credential.userId,
        credential.publicKey,
        credential.counter,
        credential.deviceType,
        credential.backedUp ? 1 : 0,
        credential.transports ? JSON.stringify(credential.transports) : null,
        credential.name,
        credential.createdAt.toISOString(),
        credential.lastUsedAt ? credential.lastUsedAt.toISOString() : null
      ]
    );
  }
  async updateCounter(id, counter, lastUsedAt = /* @__PURE__ */ new Date()) {
    await this.db.query(
      "UPDATE passkey_credentials SET counter = $1, last_used_at = $2 WHERE id = $3",
      [counter, lastUsedAt.toISOString(), id]
    );
  }
  async delete(id, userId) {
    await this.db.query(
      "DELETE FROM passkey_credentials WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
  }
};

// server/infrastructure/security/TotpService.ts
import crypto5 from "crypto";
var BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Encode(buffer) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < buffer.length; i++) {
    value = value << 8 | (buffer[i] ?? 0);
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[value >>> bits - 5 & 31] ?? "";
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[value << 5 - bits & 31] ?? "";
  }
  return output;
}
function base32Decode(input) {
  const clean = input.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (let i = 0; i < clean.length; i++) {
    const char = clean.charAt(i);
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = value << 5 | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push(value >>> bits - 8 & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}
var TotpService = class {
  generateSecret(byteLength = 20) {
    const buffer = crypto5.randomBytes(byteLength);
    return base32Encode(buffer);
  }
  generateTotpUri(email, issuer, secret) {
    const encIssuer = encodeURIComponent(issuer);
    const encEmail = encodeURIComponent(email);
    return `otpauth://totp/${encIssuer}:${encEmail}?secret=${secret}&issuer=${encIssuer}&algorithm=SHA1&digits=6&period=30`;
  }
  generateTotpCode(secret, timestamp = Date.now()) {
    const secretBuffer = base32Decode(secret);
    const step = 30;
    const counter = Math.floor(timestamp / 1e3 / step);
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeBigUInt64BE(BigInt(counter));
    const hmac = crypto5.createHmac("sha1", secretBuffer).update(timeBuffer).digest();
    const offset = (hmac[hmac.length - 1] ?? 0) & 15;
    const b0 = hmac[offset] ?? 0;
    const b1 = hmac[offset + 1] ?? 0;
    const b2 = hmac[offset + 2] ?? 0;
    const b3 = hmac[offset + 3] ?? 0;
    const binary = (b0 & 127) << 24 | (b1 & 255) << 16 | (b2 & 255) << 8 | b3 & 255;
    const code = (binary % 1e6).toString().padStart(6, "0");
    return code;
  }
  verifyToken(secret, token, window = 1) {
    if (!token || typeof token !== "string") return false;
    const cleanToken = token.trim();
    if (!/^\d{6}$/.test(cleanToken)) return false;
    const now9 = Date.now();
    const stepMs = 30 * 1e3;
    const tokenBuf = Buffer.from(cleanToken, "ascii");
    for (let i = -window; i <= window; i++) {
      const expected = this.generateTotpCode(secret, now9 + i * stepMs);
      const expectedBuf = Buffer.from(expected, "ascii");
      if (tokenBuf.length === expectedBuf.length && crypto5.timingSafeEqual(tokenBuf, expectedBuf)) {
        return true;
      }
    }
    return false;
  }
  generateRecoveryCodes(count = 8) {
    const plain = [];
    const hashed = [];
    for (let i = 0; i < count; i++) {
      const part1 = crypto5.randomBytes(5).toString("hex").toUpperCase();
      const part2 = crypto5.randomBytes(5).toString("hex").toUpperCase();
      const code = `${part1}-${part2}`;
      plain.push(code);
      const hash = this.hashRecoveryCode(code);
      hashed.push(hash);
    }
    return { plain, hashed };
  }
  hashRecoveryCode(code) {
    const normalized = code.replace(/[\s-]/g, "").toUpperCase();
    return crypto5.createHash("sha256").update(normalized).digest("hex");
  }
  verifyRecoveryCode(plain, hashedCodes) {
    if (!plain || typeof plain !== "string") {
      return { valid: false, remainingHashed: hashedCodes };
    }
    const targetBuf = Buffer.from(this.hashRecoveryCode(plain), "hex");
    let matchIndex = -1;
    for (let i = 0; i < hashedCodes.length; i++) {
      const candidate = hashedCodes[i];
      if (!candidate) continue;
      try {
        const candBuf = Buffer.from(candidate, "hex");
        if (candBuf.length === targetBuf.length && crypto5.timingSafeEqual(candBuf, targetBuf)) {
          matchIndex = i;
        }
      } catch {
      }
    }
    if (matchIndex === -1) {
      return { valid: false, remainingHashed: hashedCodes };
    }
    const remaining = [...hashedCodes];
    remaining.splice(matchIndex, 1);
    return { valid: true, remainingHashed: remaining };
  }
};
var defaultTotpService = new TotpService();

// server/infrastructure/security/BcryptPasswordHasher.ts
import bcrypt from "bcryptjs";
init_config();
var BcryptPasswordHasher = class {
  constructor(saltRounds = getBcryptRounds()) {
    if (isNaN(saltRounds) || saltRounds < 10 || saltRounds > 14) {
      throw new Error(`Invalid BCRYPT_ROUNDS: ${saltRounds}. Must be between 10 and 14.`);
    }
    this.saltRounds = saltRounds;
  }
  async hash(password) {
    return bcrypt.hash(password, this.saltRounds);
  }
  async compare(password, hash) {
    return bcrypt.compare(password, hash);
  }
};
var defaultPasswordHasher = new BcryptPasswordHasher();
User.setDefaultHasher(defaultPasswordHasher);

// server/infrastructure/security/JwtTokenService.ts
init_config();
import crypto6 from "crypto";
import jwt2 from "jsonwebtoken";
var JwtTokenService = class {
  constructor(secret = JWT_SECRET, accessTtl = ACCESS_TOKEN_TTL) {
    this.secret = secret;
    this.accessTtl = accessTtl;
  }
  signAccessToken(payload) {
    return jwt2.sign(payload, this.secret, { expiresIn: this.accessTtl });
  }
  verifyAccessToken(token) {
    return jwt2.verify(token, this.secret);
  }
  generateRandomToken(bytes = 32) {
    return crypto6.randomBytes(bytes).toString("base64url");
  }
  hashToken(token) {
    return crypto6.createHash("sha256").update(token).digest("hex");
  }
  slugify(name) {
    const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "workspace";
    return `${base}-${crypto6.randomBytes(3).toString("hex")}`;
  }
};
var defaultTokenService = new JwtTokenService();

// server/domain/services/OAuthService.ts
var OAuthService = class _OAuthService {
  constructor(userRepository2, orgRepository2, subscriptionRepository2, membershipRepository4, oauthAccountRepository2, authService2, oauthProviderClient2, twoFactorRepository2, tokenService2, config = { appUrl: "http://localhost:40001" }, auditLogger) {
    this.userRepository = userRepository2;
    this.orgRepository = orgRepository2;
    this.subscriptionRepository = subscriptionRepository2;
    this.membershipRepository = membershipRepository4;
    this.oauthAccountRepository = oauthAccountRepository2;
    this.authService = authService2;
    this.oauthProviderClient = oauthProviderClient2;
    this.twoFactorRepository = twoFactorRepository2;
    this.tokenService = tokenService2;
    this.config = config;
    this.auditLogger = auditLogger;
  }
  static {
    this.defaultAuditLogger = () => {
    };
  }
  static {
    this.defaultAllowDevMock = false;
  }
  static setDefaultAuditLogger(logger2) {
    _OAuthService.defaultAuditLogger = logger2;
  }
  static setDefaultAllowDevMock(allow) {
    _OAuthService.defaultAllowDevMock = allow;
  }
  logAudit(event, actorId, details) {
    (this.auditLogger ?? _OAuthService.defaultAuditLogger)(event, actorId, details);
  }
  get activeTokenService() {
    const ts = this.tokenService ?? this.authService.tokenService;
    if (!ts) {
      throw new Error("ITokenService not configured in OAuthService");
    }
    return ts;
  }
  /**
   * Check if real provider OAuth credentials are configured.
   */
  hasRealCredentials(provider) {
    if (this.config.allowDevMock ?? _OAuthService.defaultAllowDevMock) return true;
    if (provider === "google") {
      return Boolean(this.config.googleClientId && this.config.googleClientId !== "google-client-id-mock");
    }
    if (provider === "github") {
      return Boolean(this.config.githubClientId && this.config.githubClientId !== "github-client-id-mock");
    }
    return false;
  }
  /**
   * Generates the OAuth authorization URL for the chosen provider.
   */
  getAuthorizationUrl(provider, state) {
    const prov = provider.toLowerCase();
    const callbackUrl = `${this.config.appUrl}/api/auth/oauth/${prov}/callback`;
    if (prov === "google") {
      const clientId = this.config.googleClientId || "google-client-id-mock";
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: callbackUrl,
        response_type: "code",
        scope: "openid email profile",
        state,
        access_type: "offline",
        prompt: "select_account"
      });
      return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    }
    if (prov === "github") {
      const clientId = this.config.githubClientId || "github-client-id-mock";
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: callbackUrl,
        scope: "read:user user:email",
        state
      });
      return `https://github.com/login/oauth/authorize?${params.toString()}`;
    }
    throw new BusinessException(`Unsupported OAuth provider: ${provider}`);
  }
  /**
   * Exchanges authorization code with the provider and processes the resulting identity profile.
   */
  async handleCallback(provider, code, ip) {
    const callbackUrl = `${this.config.appUrl}/api/auth/oauth/${provider.toLowerCase()}/callback`;
    const profile = await this.oauthProviderClient.exchangeCode(provider, code, callbackUrl);
    return this.authenticateWithProfile(profile, ip);
  }
  /**
   * Core identity resolution:
   * 1. Check verified email
   * 2. If provider link exists -> authenticate user
   * 3. Else if email matches existing user -> link provider to account
   * 4. Else -> bootstrap brand new user + personal organization
   * 5. Enforce 2FA challenge if active on the user
   */
  async authenticateWithProfile(profile, ip) {
    if (!profile.emailVerified) {
      throw new BusinessException("OAuth email address is not verified by provider");
    }
    const provider = profile.provider.toLowerCase();
    const providerSub = profile.providerSub;
    const email = profile.email.toLowerCase().trim();
    const existingLink = await this.oauthAccountRepository.findByProviderAndSub(provider, providerSub);
    if (existingLink) {
      const user = await this.userRepository.findById(existingLink.userId);
      if (!user || !user.isActive) {
        throw new BusinessException("Account is disabled or not found");
      }
      if (this.twoFactorRepository) {
        const twoFactor = await this.twoFactorRepository.findByUserId(user.id);
        if (twoFactor && twoFactor.isEnabled) {
          const mfaToken = this.activeTokenService.signAccessToken({
            userId: user.id,
            email: user.email,
            role: user.role,
            orgId: user.orgId,
            purpose: "mfa"
          });
          return { mfaRequired: true, mfaToken };
        }
      }
      existingLink.updatedAt = /* @__PURE__ */ new Date();
      await this.oauthAccountRepository.save(existingLink);
      const org2 = await this.authService.ensureOrg(user);
      const tokens2 = await this.authService.issueSession(user.id, user, ip);
      this.logAudit("oauth.login", user.id, {
        provider,
        providerSub,
        orgId: org2.id
      });
      return { user, org: org2, tokens: tokens2, isNewUser: false };
    }
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      if (!existingUser.isActive) {
        throw new BusinessException("Account is disabled or not found");
      }
      if (this.twoFactorRepository) {
        const twoFactor = await this.twoFactorRepository.findByUserId(existingUser.id);
        if (twoFactor && twoFactor.isEnabled) {
          const mfaToken = this.activeTokenService.signAccessToken({
            userId: existingUser.id,
            email: existingUser.email,
            role: existingUser.role,
            orgId: existingUser.orgId,
            purpose: "mfa"
          });
          return { mfaRequired: true, mfaToken };
        }
      }
      const newLink2 = OAuthAccount.create(
        existingUser.id,
        provider,
        providerSub,
        existingUser.orgId
      );
      await this.oauthAccountRepository.save(newLink2);
      const org2 = await this.authService.ensureOrg(existingUser);
      const tokens2 = await this.authService.issueSession(existingUser.id, existingUser, ip);
      this.logAudit("oauth.linked", existingUser.id, {
        provider,
        providerSub,
        orgId: org2.id
      });
      return { user: existingUser, org: org2, tokens: tokens2, isNewUser: false };
    }
    const hasUsers = await this.userRepository.hasUsers();
    const role = !hasUsers ? "admin" : "user";
    const cleanName = profile.name?.trim() || email.split("@")[0] || "User";
    const org = new Organization(
      globalThis.crypto.randomUUID(),
      `${cleanName}'s workspace`,
      this.activeTokenService.slugify(cleanName)
    );
    await this.orgRepository.save(org);
    await this.subscriptionRepository.save(new Subscription(org.id, "free", "trialing"));
    const randomPassword = globalThis.crypto.randomUUID() + globalThis.crypto.randomUUID();
    const newUser = await User.create(cleanName, email, randomPassword, role);
    newUser.orgId = org.id;
    newUser.markVerified();
    await this.userRepository.save(newUser);
    await this.membershipRepository.save(Membership.create(newUser.id, org.id, role));
    const newLink = OAuthAccount.create(newUser.id, provider, providerSub, org.id);
    await this.oauthAccountRepository.save(newLink);
    this.logAudit("oauth.registered", newUser.id, {
      provider,
      providerSub,
      role,
      orgId: org.id
    });
    const tokens = await this.authService.issueSession(newUser.id, newUser, ip);
    return { user: newUser, org, tokens, isNewUser: true };
  }
};

// server/infrastructure/audit.ts
import fs2 from "fs";
import path2 from "path";
init_config();
init_pg();
init_observability();
var AUDIT_LOG_PATH = path2.join(DATA_DIR || path2.join(process.cwd(), "data"), "audit.log");
var isPostgresActive = Boolean(DATABASE_URL && DATABASE_URL.trim().length > 0);
function audit(event, actorId, details = {}) {
  const orgId = typeof details.orgId === "string" ? details.orgId : null;
  const now9 = /* @__PURE__ */ new Date();
  const id = globalThis.crypto.randomUUID();
  const entry = {
    id,
    timestamp: now9.toISOString(),
    event,
    actorId,
    orgId,
    details
  };
  const safeConsoleEntry = {
    ...entry,
    details: redactPII(details)
  };
  const line = JSON.stringify(safeConsoleEntry) + "\n";
  console.log("[AUDIT]", JSON.stringify(safeConsoleEntry));
  const aggregateType = event.split(".")[0] || "domain";
  const aggregateId = details.targetUserId || details.targetId || orgId || actorId;
  const detailsJson = JSON.stringify(details);
  const outboxPayloadJson = JSON.stringify({ ...details, actorId, orgId });
  if (isPostgresActive) {
    pgExecutor.query(
      `INSERT INTO audit_logs (id, timestamp, event, actor_id, org_id, details)
         VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, entry.timestamp, event, actorId, orgId, detailsJson]
    ).catch(() => void 0);
    pgExecutor.query(
      `INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status, retry_count, created_at)
         VALUES ($1, $2, $3, $4, $5, 'pending', 0, $6)`,
      [id, aggregateType, aggregateId, event, outboxPayloadJson, entry.timestamp]
    ).catch(() => void 0);
  } else {
    try {
      db.prepare(
        `INSERT INTO audit_logs (id, timestamp, event, actor_id, org_id, details)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(id, entry.timestamp, event, actorId, orgId, detailsJson);
      db.prepare(
        `INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status, retry_count, created_at)
         VALUES (?, ?, ?, ?, ?, 'pending', 0, ?)`
      ).run(
        id,
        aggregateType,
        aggregateId,
        event,
        outboxPayloadJson,
        entry.timestamp
      );
    } catch {
    }
  }
  const dir = path2.dirname(AUDIT_LOG_PATH);
  fs2.promises.mkdir(dir, { recursive: true }).then(() => fs2.promises.appendFile(AUDIT_LOG_PATH, line, "utf-8")).catch(() => {
  });
}

// server/infrastructure/modules/authModule.ts
User.setDefaultHasher(defaultPasswordHasher);
AuthService.setDefaultTokenService(defaultTokenService);
OAuthService.setDefaultAuditLogger(audit);
OAuthService.setDefaultAllowDevMock(IS_TEST);
var tokenService = defaultTokenService;
var totpService = defaultTotpService;
function createAuthModule(options2) {
  const isPostgres = options2?.isPostgres ?? Boolean(DATABASE_URL);
  const userRepository2 = isPostgres ? new PgUserRepository() : new SqliteUserRepository();
  const tokenStore2 = isPostgres ? new PgTokenStore() : new SqliteTokenStore();
  const twoFactorRepository2 = isPostgres ? new PgTwoFactorRepository() : new SqliteTwoFactorRepository();
  const oauthAccountRepository2 = isPostgres ? new PgOAuthAccountRepository() : new SqliteOAuthAccountRepository();
  const passkeyRepository2 = isPostgres ? new PgPasskeyRepository() : new SqlitePasskeyRepository();
  return {
    userRepository: userRepository2,
    tokenStore: tokenStore2,
    twoFactorRepository: twoFactorRepository2,
    totpService: defaultTotpService,
    oauthAccountRepository: oauthAccountRepository2,
    passkeyRepository: passkeyRepository2,
    passwordHasher: defaultPasswordHasher,
    tokenService: defaultTokenService
  };
}
var defaultAuthModule = createAuthModule();
var userRepository = defaultAuthModule.userRepository;
var tokenStore = defaultAuthModule.tokenStore;
var twoFactorRepository = defaultAuthModule.twoFactorRepository;
var oauthAccountRepository = defaultAuthModule.oauthAccountRepository;
var passkeyRepository = defaultAuthModule.passkeyRepository;

// server/infrastructure/modules/billingModule.ts
init_config();

// server/infrastructure/repositories/SqliteBillingRepository.ts
import crypto7 from "crypto";
function now3() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
var SqliteBillingRepository = class {
  // -- organizations --
  async findById(id) {
    const r = db.prepare("SELECT * FROM organizations WHERE id = ?").get(id);
    if (!r) return null;
    return new Organization(r.id, r.name, r.slug, r.plan, r.status, new Date(r.created_at));
  }
  async findBySlug(slug) {
    const r = db.prepare("SELECT * FROM organizations WHERE slug = ?").get(slug);
    if (!r) return null;
    return new Organization(r.id, r.name, r.slug, r.plan, r.status, new Date(r.created_at));
  }
  async save(entity) {
    if (entity instanceof Organization) {
      db.prepare(
        `INSERT INTO organizations (id, name, slug, plan, status, created_at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, slug=excluded.slug, plan=excluded.plan, status=excluded.status`
      ).run(entity.id, entity.name, entity.slug, entity.plan, entity.status, entity.createdAt.toISOString());
      return;
    }
    db.prepare(
      `INSERT INTO subscriptions (org_id, plan, status, provider, provider_ref, customer_ref, grace_until, current_period_end, created_at, updated_at, seats)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(org_id) DO UPDATE SET plan=excluded.plan, status=excluded.status, provider=excluded.provider,
         provider_ref=excluded.provider_ref, customer_ref=excluded.customer_ref, grace_until=excluded.grace_until,
         current_period_end=excluded.current_period_end, updated_at=excluded.updated_at, seats=excluded.seats`
    ).run(
      entity.orgId,
      entity.plan,
      entity.status,
      entity.provider,
      entity.providerRef,
      entity.customerRef,
      entity.graceUntil?.toISOString() ?? null,
      entity.currentPeriodEnd?.toISOString() ?? null,
      entity.createdAt.toISOString(),
      now3(),
      entity.seats ?? 5
    );
  }
  async recordWebhookEvent(eventId, type) {
    const res = db.prepare(
      "INSERT INTO webhook_events (event_id, type, received_at) VALUES (?, ?, ?) ON CONFLICT(event_id) DO NOTHING"
    ).run(eventId, type, now3());
    return Number(res.changes) === 1;
  }
  // -- subscriptions (billing seam) --
  async findByOrgId(orgId) {
    const r = db.prepare("SELECT * FROM subscriptions WHERE org_id = ?").get(orgId);
    if (!r) return null;
    return this.row(r);
  }
  async findByProviderRef(providerRef) {
    const r = db.prepare("SELECT * FROM subscriptions WHERE provider_ref = ?").get(providerRef);
    if (!r) return null;
    return this.row(r);
  }
  row(r) {
    return new Subscription(
      r.org_id,
      r.plan,
      r.status,
      r.provider,
      r.provider_ref,
      r.current_period_end ? new Date(r.current_period_end) : null,
      new Date(r.created_at),
      new Date(r.updated_at),
      r.customer_ref ?? null,
      r.grace_until ? new Date(r.grace_until) : null,
      r.seats ?? 5
    );
  }
  async updatePlan(orgId, plan, status) {
    const existing = await this.findByOrgId(orgId);
    const sub = existing ?? new Subscription(orgId);
    sub.plan = plan;
    sub.status = status;
    sub.updatedAt = /* @__PURE__ */ new Date();
    await this.save(sub);
    const org = await this.findById(orgId);
    if (org) {
      org.plan = plan;
      await this.save(org);
    }
    return sub;
  }
  // -- metered usage tracking --
  async recordUsage(event) {
    const id = crypto7.randomUUID();
    const qty = event.quantity ?? 1;
    const ts = (event.timestamp ?? /* @__PURE__ */ new Date()).toISOString();
    const idem = event.idempotencyKey ?? null;
    if (idem) {
      const existing = db.prepare("SELECT * FROM usage_events WHERE org_id = ? AND idempotency_key = ?").get(event.orgId, idem);
      if (existing) {
        return {
          id: existing.id,
          orgId: existing.org_id,
          eventName: existing.event_name,
          quantity: existing.quantity,
          idempotencyKey: existing.idempotency_key,
          timestamp: new Date(existing.timestamp)
        };
      }
    }
    db.prepare(
      `INSERT INTO usage_events (id, org_id, event_name, quantity, idempotency_key, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, event.orgId, event.eventName, qty, idem, ts);
    return {
      id,
      orgId: event.orgId,
      eventName: event.eventName,
      quantity: qty,
      idempotencyKey: idem,
      timestamp: new Date(ts)
    };
  }
  async getUsage(orgId, eventName, since) {
    if (since) {
      const r2 = db.prepare(
        "SELECT COALESCE(SUM(quantity), 0) AS total FROM usage_events WHERE org_id = ? AND event_name = ? AND timestamp >= ?"
      ).get(orgId, eventName, since.toISOString());
      return Number(r2?.total ?? 0);
    }
    const r = db.prepare(
      "SELECT COALESCE(SUM(quantity), 0) AS total FROM usage_events WHERE org_id = ? AND event_name = ?"
    ).get(orgId, eventName);
    return Number(r?.total ?? 0);
  }
};

// server/infrastructure/repositories/PgBillingRepository.ts
init_pg();
import crypto8 from "crypto";
function now4() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
var PgBillingRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findById(id) {
    const res = await this.db.query("SELECT * FROM organizations WHERE id = $1", [id]);
    if (!res.rows[0]) return null;
    const r = res.rows[0];
    return new Organization(r.id, r.name, r.slug, r.plan, r.status, new Date(r.created_at));
  }
  async findBySlug(slug) {
    const res = await this.db.query("SELECT * FROM organizations WHERE slug = $1", [slug]);
    if (!res.rows[0]) return null;
    const r = res.rows[0];
    return new Organization(r.id, r.name, r.slug, r.plan, r.status, new Date(r.created_at));
  }
  async save(entity) {
    if (entity instanceof Organization) {
      const query2 = `
        INSERT INTO organizations (id, name, slug, plan, status, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT(id) DO UPDATE SET
          name = EXCLUDED.name,
          slug = EXCLUDED.slug,
          plan = EXCLUDED.plan,
          status = EXCLUDED.status
      `;
      await this.db.query(query2, [
        entity.id,
        entity.name,
        entity.slug,
        entity.plan,
        entity.status,
        entity.createdAt.toISOString()
      ]);
      return;
    }
    const query = `
      INSERT INTO subscriptions (org_id, plan, status, provider, provider_ref, customer_ref, grace_until, current_period_end, created_at, updated_at, seats)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT(org_id) DO UPDATE SET
        plan = EXCLUDED.plan,
        status = EXCLUDED.status,
        provider = EXCLUDED.provider,
        provider_ref = EXCLUDED.provider_ref,
        customer_ref = EXCLUDED.customer_ref,
        grace_until = EXCLUDED.grace_until,
        current_period_end = EXCLUDED.current_period_end,
        updated_at = EXCLUDED.updated_at,
        seats = EXCLUDED.seats
    `;
    await this.db.query(query, [
      entity.orgId,
      entity.plan,
      entity.status,
      entity.provider,
      entity.providerRef,
      entity.customerRef,
      entity.graceUntil?.toISOString() ?? null,
      entity.currentPeriodEnd?.toISOString() ?? null,
      entity.createdAt.toISOString(),
      now4(),
      entity.seats ?? 5
    ]);
  }
  async recordWebhookEvent(eventId, type) {
    const res = await this.db.query(
      "INSERT INTO webhook_events (event_id, type, received_at) VALUES ($1, $2, $3) ON CONFLICT(event_id) DO NOTHING",
      [eventId, type, now4()]
    );
    return (res.rowCount ?? 0) === 1;
  }
  async findByOrgId(orgId) {
    const res = await this.db.query("SELECT * FROM subscriptions WHERE org_id = $1", [orgId]);
    if (!res.rows[0]) return null;
    return this.toSubscription(res.rows[0]);
  }
  async findByProviderRef(providerRef) {
    const res = await this.db.query("SELECT * FROM subscriptions WHERE provider_ref = $1", [providerRef]);
    if (!res.rows[0]) return null;
    return this.toSubscription(res.rows[0]);
  }
  toSubscription(r) {
    return new Subscription(
      r.org_id,
      r.plan,
      r.status,
      r.provider,
      r.provider_ref,
      r.current_period_end ? new Date(r.current_period_end) : null,
      new Date(r.created_at),
      new Date(r.updated_at),
      r.customer_ref ?? null,
      r.grace_until ? new Date(r.grace_until) : null,
      Number(r.seats ?? 5)
    );
  }
  async updatePlan(orgId, plan, status) {
    const existing = await this.findByOrgId(orgId);
    const sub = existing ?? new Subscription(orgId);
    sub.plan = plan;
    sub.status = status;
    sub.updatedAt = /* @__PURE__ */ new Date();
    await this.save(sub);
    const org = await this.findById(orgId);
    if (org) {
      org.plan = plan;
      await this.save(org);
    }
    return sub;
  }
  // -- metered usage tracking --
  async recordUsage(event) {
    const id = crypto8.randomUUID();
    const qty = event.quantity ?? 1;
    const ts = (event.timestamp ?? /* @__PURE__ */ new Date()).toISOString();
    const idem = event.idempotencyKey ?? null;
    if (idem) {
      const inserted = await this.db.query(
        `INSERT INTO usage_events (id, org_id, event_name, quantity, idempotency_key, timestamp)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT(org_id, idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING
         RETURNING *`,
        [id, event.orgId, event.eventName, qty, idem, ts]
      );
      if (inserted.rows[0]) {
        const r = inserted.rows[0];
        return {
          id: r.id,
          orgId: r.org_id,
          eventName: r.event_name,
          quantity: Number(r.quantity),
          idempotencyKey: r.idempotency_key,
          timestamp: new Date(r.timestamp)
        };
      }
      const existing = await this.db.query(
        "SELECT * FROM usage_events WHERE org_id = $1 AND idempotency_key = $2",
        [event.orgId, idem]
      );
      if (existing.rows[0]) {
        const r = existing.rows[0];
        return {
          id: r.id,
          orgId: r.org_id,
          eventName: r.event_name,
          quantity: Number(r.quantity),
          idempotencyKey: r.idempotency_key,
          timestamp: new Date(r.timestamp)
        };
      }
    }
    await this.db.query(
      `INSERT INTO usage_events (id, org_id, event_name, quantity, idempotency_key, timestamp)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, event.orgId, event.eventName, qty, idem, ts]
    );
    return {
      id,
      orgId: event.orgId,
      eventName: event.eventName,
      quantity: qty,
      idempotencyKey: idem,
      timestamp: new Date(ts)
    };
  }
  async getUsage(orgId, eventName, since) {
    if (since) {
      const res2 = await this.db.query(
        "SELECT COALESCE(SUM(quantity), 0) AS total FROM usage_events WHERE org_id = $1 AND event_name = $2 AND timestamp >= $3",
        [orgId, eventName, since.toISOString()]
      );
      return Number(res2.rows[0]?.total ?? 0);
    }
    const res = await this.db.query(
      "SELECT COALESCE(SUM(quantity), 0) AS total FROM usage_events WHERE org_id = $1 AND event_name = $2",
      [orgId, eventName]
    );
    return Number(res.rows[0]?.total ?? 0);
  }
};

// server/infrastructure/modules/billingModule.ts
function createBillingModule(options2) {
  const isPostgres = options2?.isPostgres ?? Boolean(DATABASE_URL);
  const billingRepository2 = isPostgres ? new PgBillingRepository() : new SqliteBillingRepository();
  return {
    billingRepository: billingRepository2,
    orgRepository: billingRepository2,
    subscriptionRepository: billingRepository2
  };
}
var defaultBillingModule = createBillingModule();
var billingRepository = defaultBillingModule.billingRepository;
var orgRepository = defaultBillingModule.orgRepository;
var subscriptionRepository = defaultBillingModule.subscriptionRepository;

// server/infrastructure/modules/workspaceModule.ts
init_config();

// server/infrastructure/repositories/SqliteMembershipRepository.ts
function toMembership(r) {
  return new Membership(
    r.id,
    r.user_id,
    r.org_id,
    r.role,
    new Date(r.created_at)
  );
}
var SqliteMembershipRepository = class {
  async findByUserAndOrg(userId, orgId) {
    const row = db.prepare("SELECT * FROM memberships WHERE user_id = ? AND org_id = ?").get(userId, orgId);
    return row ? toMembership(row) : null;
  }
  async findAllByUser(userId) {
    const rows = db.prepare(
      `SELECT m.*, o.id AS o_id, o.name AS o_name, o.slug AS o_slug, o.plan AS o_plan, o.status AS o_status, o.created_at AS o_created_at
         FROM memberships m
         JOIN organizations o ON m.org_id = o.id
         WHERE m.user_id = ?
         ORDER BY m.created_at ASC`
    ).all(userId);
    return rows.map((r) => ({
      membership: toMembership(r),
      organization: new Organization(
        r.o_id,
        r.o_name,
        r.o_slug,
        r.o_plan,
        r.o_status,
        new Date(r.o_created_at)
      )
    }));
  }
  async findAllByOrg(orgId) {
    const rows = db.prepare("SELECT * FROM memberships WHERE org_id = ? ORDER BY created_at ASC").all(orgId);
    return rows.map(toMembership);
  }
  async save(membership) {
    db.prepare(
      `INSERT INTO memberships (id, user_id, org_id, role, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, org_id) DO UPDATE SET role = excluded.role`
    ).run(
      membership.id,
      membership.userId,
      membership.orgId,
      membership.role,
      membership.createdAt.toISOString()
    );
  }
  async delete(userId, orgId) {
    db.prepare("DELETE FROM memberships WHERE user_id = ? AND org_id = ?").run(userId, orgId);
  }
  async countAdminsByOrg(orgId) {
    const row = db.prepare("SELECT COUNT(*) AS n FROM memberships WHERE org_id = ? AND role = 'admin'").get(orgId);
    return row.n;
  }
  async countByOrg(orgId) {
    const row = db.prepare("SELECT COUNT(*) AS n FROM memberships WHERE org_id = ?").get(orgId);
    return row.n;
  }
};

// server/infrastructure/repositories/PgMembershipRepository.ts
init_pg();
function toMembership2(r) {
  return new Membership(
    r.id,
    r.user_id,
    r.org_id,
    r.role,
    new Date(r.created_at)
  );
}
var PgMembershipRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findByUserAndOrg(userId, orgId) {
    const res = await this.db.query(
      "SELECT * FROM memberships WHERE user_id = $1 AND org_id = $2",
      [userId, orgId]
    );
    return res.rows[0] ? toMembership2(res.rows[0]) : null;
  }
  async findAllByUser(userId) {
    const res = await this.db.query(
      `SELECT m.*, o.id AS o_id, o.name AS o_name, o.slug AS o_slug, o.plan AS o_plan, o.status AS o_status, o.created_at AS o_created_at
       FROM memberships m
       JOIN organizations o ON m.org_id = o.id
       WHERE m.user_id = $1
       ORDER BY m.created_at ASC`,
      [userId]
    );
    return res.rows.map((r) => ({
      membership: toMembership2(r),
      organization: new Organization(
        r.o_id,
        r.o_name,
        r.o_slug,
        r.o_plan,
        r.o_status,
        new Date(r.o_created_at)
      )
    }));
  }
  async findAllByOrg(orgId) {
    const res = await this.db.query(
      "SELECT * FROM memberships WHERE org_id = $1 ORDER BY created_at ASC",
      [orgId]
    );
    return res.rows.map(toMembership2);
  }
  async save(membership) {
    await this.db.query(
      `INSERT INTO memberships (id, user_id, org_id, role, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT(user_id, org_id) DO UPDATE SET role = EXCLUDED.role`,
      [
        membership.id,
        membership.userId,
        membership.orgId,
        membership.role,
        membership.createdAt.toISOString()
      ]
    );
  }
  async delete(userId, orgId) {
    await this.db.query(
      "DELETE FROM memberships WHERE user_id = $1 AND org_id = $2",
      [userId, orgId]
    );
  }
  async countAdminsByOrg(orgId) {
    const res = await this.db.query(
      "SELECT COUNT(*) AS n FROM memberships WHERE org_id = $1 AND role = 'admin'",
      [orgId]
    );
    return Number(res.rows[0]?.n ?? 0);
  }
  async countByOrg(orgId) {
    const res = await this.db.query(
      "SELECT COUNT(*) AS n FROM memberships WHERE org_id = $1",
      [orgId]
    );
    return Number(res.rows[0]?.n ?? 0);
  }
};

// server/domain/entities/ApiKey.ts
var ApiKey = class {
  constructor(id, orgId, userId, name, keyPrefix, keyHash, scopes, expiresAt = null, lastUsedAt = null, createdAt = /* @__PURE__ */ new Date()) {
    this.id = id;
    this.orgId = orgId;
    this.userId = userId;
    this.name = name;
    this.keyPrefix = keyPrefix;
    this.keyHash = keyHash;
    this.scopes = scopes;
    this.expiresAt = expiresAt;
    this.lastUsedAt = lastUsedAt;
    this.createdAt = createdAt;
  }
  hasScope(scope) {
    if (this.scopes.includes("*") || this.scopes.includes("admin")) return true;
    return this.scopes.includes(scope);
  }
  isExpired() {
    if (!this.expiresAt) return false;
    return this.expiresAt.getTime() < Date.now();
  }
};

// server/infrastructure/repositories/SqliteApiKeyRepository.ts
function toEntity9(r) {
  return new ApiKey(
    r.id,
    r.org_id,
    r.user_id,
    r.name,
    r.key_prefix,
    r.key_hash,
    JSON.parse(r.scopes),
    r.expires_at ? new Date(r.expires_at) : null,
    r.last_used_at ? new Date(r.last_used_at) : null,
    new Date(r.created_at)
  );
}
var SqliteApiKeyRepository = class {
  async findById(id, orgId) {
    const row = db.prepare("SELECT * FROM api_keys WHERE id = ? AND org_id = ?").get(id, orgId);
    return row ? toEntity9(row) : null;
  }
  async findByHash(keyHash) {
    const row = db.prepare("SELECT * FROM api_keys WHERE key_hash = ?").get(keyHash);
    return row ? toEntity9(row) : null;
  }
  async findAllByOrg(orgId) {
    const rows = db.prepare("SELECT * FROM api_keys WHERE org_id = ? ORDER BY created_at DESC").all(orgId);
    return rows.map(toEntity9);
  }
  async save(apiKey) {
    db.prepare(
      `INSERT INTO api_keys (id, org_id, user_id, name, key_prefix, key_hash, scopes, expires_at, last_used_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name,
         scopes=excluded.scopes,
         expires_at=excluded.expires_at,
         last_used_at=excluded.last_used_at`
    ).run(
      apiKey.id,
      apiKey.orgId,
      apiKey.userId,
      apiKey.name,
      apiKey.keyPrefix,
      apiKey.keyHash,
      JSON.stringify(apiKey.scopes),
      apiKey.expiresAt?.toISOString() ?? null,
      apiKey.lastUsedAt?.toISOString() ?? null,
      apiKey.createdAt.toISOString()
    );
  }
  async updateLastUsed(id, orgId) {
    db.prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ? AND org_id = ?").run(
      (/* @__PURE__ */ new Date()).toISOString(),
      id,
      orgId
    );
  }
  async delete(id, orgId) {
    db.prepare("DELETE FROM api_keys WHERE id = ? AND org_id = ?").run(id, orgId);
  }
};

// server/infrastructure/repositories/PgApiKeyRepository.ts
init_pg();
function toEntity10(r) {
  return new ApiKey(
    r.id,
    r.org_id,
    r.user_id,
    r.name,
    r.key_prefix,
    r.key_hash,
    typeof r.scopes === "string" ? JSON.parse(r.scopes) : r.scopes,
    r.expires_at ? new Date(r.expires_at) : null,
    r.last_used_at ? new Date(r.last_used_at) : null,
    new Date(r.created_at)
  );
}
var PgApiKeyRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async findById(id, orgId) {
    const res = await this.db.query(
      "SELECT * FROM api_keys WHERE id = $1 AND org_id = $2",
      [id, orgId]
    );
    return res.rows[0] ? toEntity10(res.rows[0]) : null;
  }
  async findByHash(keyHash) {
    const res = await this.db.query(
      "SELECT * FROM api_keys WHERE key_hash = $1",
      [keyHash]
    );
    return res.rows[0] ? toEntity10(res.rows[0]) : null;
  }
  async findAllByOrg(orgId) {
    const res = await this.db.query(
      "SELECT * FROM api_keys WHERE org_id = $1 ORDER BY created_at DESC",
      [orgId]
    );
    return res.rows.map(toEntity10);
  }
  async save(apiKey) {
    await this.db.query(
      `INSERT INTO api_keys (id, org_id, user_id, name, key_prefix, key_hash, scopes, expires_at, last_used_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT(id) DO UPDATE SET
         name = EXCLUDED.name,
         scopes = EXCLUDED.scopes,
         expires_at = EXCLUDED.expires_at,
         last_used_at = EXCLUDED.last_used_at`,
      [
        apiKey.id,
        apiKey.orgId,
        apiKey.userId,
        apiKey.name,
        apiKey.keyPrefix,
        apiKey.keyHash,
        JSON.stringify(apiKey.scopes),
        apiKey.expiresAt?.toISOString() ?? null,
        apiKey.lastUsedAt?.toISOString() ?? null,
        apiKey.createdAt.toISOString()
      ]
    );
  }
  async updateLastUsed(id, orgId) {
    await this.db.query(
      "UPDATE api_keys SET last_used_at = $1 WHERE id = $2 AND org_id = $3",
      [(/* @__PURE__ */ new Date()).toISOString(), id, orgId]
    );
  }
  async delete(id, orgId) {
    await this.db.query("DELETE FROM api_keys WHERE id = $1 AND org_id = $2", [id, orgId]);
  }
};

// server/domain/entities/AuditLogEntry.ts
var AuditLogEntry = class _AuditLogEntry {
  constructor(id, timestamp, event, actorId, orgId, details) {
    this.id = id;
    this.timestamp = timestamp;
    this.event = event;
    this.actorId = actorId;
    this.orgId = orgId;
    this.details = details;
  }
  static create(event, actorId, orgId, details = {}) {
    return new _AuditLogEntry(
      globalThis.crypto.randomUUID(),
      /* @__PURE__ */ new Date(),
      event,
      actorId,
      orgId,
      details
    );
  }
};

// server/infrastructure/repositories/SqliteAuditLogRepository.ts
function toEntity11(r) {
  return new AuditLogEntry(
    r.id,
    new Date(r.timestamp),
    r.event,
    r.actor_id,
    r.org_id,
    JSON.parse(r.details)
  );
}
var SqliteAuditLogRepository = class {
  async save(entry) {
    db.prepare(
      `INSERT INTO audit_logs (id, timestamp, event, actor_id, org_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      entry.id,
      entry.timestamp.toISOString(),
      entry.event,
      entry.actorId,
      entry.orgId,
      JSON.stringify(entry.details)
    );
  }
  async query(filters) {
    const limit = Math.min(Math.max(filters.limit ?? 50, 1), 200);
    const offset = Math.max(filters.offset ?? 0, 0);
    let countRow;
    let rows;
    if (filters.actorId && filters.event) {
      countRow = db.prepare("SELECT COUNT(*) as count FROM audit_logs WHERE org_id = ? AND actor_id = ? AND event = ?").get(filters.orgId, filters.actorId, filters.event);
      rows = db.prepare("SELECT * FROM audit_logs WHERE org_id = ? AND actor_id = ? AND event = ? ORDER BY timestamp DESC LIMIT ? OFFSET ?").all(filters.orgId, filters.actorId, filters.event, limit, offset);
    } else if (filters.actorId) {
      countRow = db.prepare("SELECT COUNT(*) as count FROM audit_logs WHERE org_id = ? AND actor_id = ?").get(filters.orgId, filters.actorId);
      rows = db.prepare("SELECT * FROM audit_logs WHERE org_id = ? AND actor_id = ? ORDER BY timestamp DESC LIMIT ? OFFSET ?").all(filters.orgId, filters.actorId, limit, offset);
    } else if (filters.event) {
      countRow = db.prepare("SELECT COUNT(*) as count FROM audit_logs WHERE org_id = ? AND event = ?").get(filters.orgId, filters.event);
      rows = db.prepare("SELECT * FROM audit_logs WHERE org_id = ? AND event = ? ORDER BY timestamp DESC LIMIT ? OFFSET ?").all(filters.orgId, filters.event, limit, offset);
    } else {
      countRow = db.prepare("SELECT COUNT(*) as count FROM audit_logs WHERE org_id = ?").get(filters.orgId);
      rows = db.prepare("SELECT * FROM audit_logs WHERE org_id = ? ORDER BY timestamp DESC LIMIT ? OFFSET ?").all(filters.orgId, limit, offset);
    }
    return {
      entries: rows.map(toEntity11),
      total: countRow.count
    };
  }
};

// server/infrastructure/repositories/PgAuditLogRepository.ts
init_pg();
function toEntity12(r) {
  return new AuditLogEntry(
    r.id,
    new Date(r.timestamp),
    r.event,
    r.actor_id,
    r.org_id,
    typeof r.details === "string" ? JSON.parse(r.details) : r.details
  );
}
var PgAuditLogRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async save(entry) {
    await this.db.query(
      `INSERT INTO audit_logs (id, timestamp, event, actor_id, org_id, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        entry.id,
        entry.timestamp.toISOString(),
        entry.event,
        entry.actorId,
        entry.orgId,
        JSON.stringify(entry.details)
      ]
    );
  }
  async query(filters) {
    const limit = Math.min(Math.max(filters.limit ?? 50, 1), 200);
    const offset = Math.max(filters.offset ?? 0, 0);
    let countRes;
    let rows;
    if (filters.actorId && filters.event) {
      const cRes = await this.db.query(
        "SELECT COUNT(*) as count FROM audit_logs WHERE org_id = $1 AND actor_id = $2 AND event = $3",
        [filters.orgId, filters.actorId, filters.event]
      );
      countRes = cRes.rows[0] ?? { count: 0 };
      const rRes = await this.db.query(
        "SELECT * FROM audit_logs WHERE org_id = $1 AND actor_id = $2 AND event = $3 ORDER BY timestamp DESC LIMIT $4 OFFSET $5",
        [filters.orgId, filters.actorId, filters.event, limit, offset]
      );
      rows = rRes.rows;
    } else if (filters.actorId) {
      const cRes = await this.db.query(
        "SELECT COUNT(*) as count FROM audit_logs WHERE org_id = $1 AND actor_id = $2",
        [filters.orgId, filters.actorId]
      );
      countRes = cRes.rows[0] ?? { count: 0 };
      const rRes = await this.db.query(
        "SELECT * FROM audit_logs WHERE org_id = $1 AND actor_id = $2 ORDER BY timestamp DESC LIMIT $3 OFFSET $4",
        [filters.orgId, filters.actorId, limit, offset]
      );
      rows = rRes.rows;
    } else if (filters.event) {
      const cRes = await this.db.query(
        "SELECT COUNT(*) as count FROM audit_logs WHERE org_id = $1 AND event = $2",
        [filters.orgId, filters.event]
      );
      countRes = cRes.rows[0] ?? { count: 0 };
      const rRes = await this.db.query(
        "SELECT * FROM audit_logs WHERE org_id = $1 AND event = $2 ORDER BY timestamp DESC LIMIT $3 OFFSET $4",
        [filters.orgId, filters.event, limit, offset]
      );
      rows = rRes.rows;
    } else {
      const cRes = await this.db.query(
        "SELECT COUNT(*) as count FROM audit_logs WHERE org_id = $1",
        [filters.orgId]
      );
      countRes = cRes.rows[0] ?? { count: 0 };
      const rRes = await this.db.query(
        "SELECT * FROM audit_logs WHERE org_id = $1 ORDER BY timestamp DESC LIMIT $2 OFFSET $3",
        [filters.orgId, limit, offset]
      );
      rows = rRes.rows;
    }
    return {
      entries: rows.map(toEntity12),
      total: Number(countRes.count)
    };
  }
};

// server/domain/entities/WebhookEndpoint.ts
import crypto9 from "crypto";
var WebhookEndpoint = class _WebhookEndpoint {
  constructor(id, orgId, url, secret, description, events, isActive, createdAt, updatedAt) {
    this.id = id;
    this.orgId = orgId;
    this.url = url;
    this.secret = secret;
    this.description = description;
    this.events = events;
    this.isActive = isActive;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
  static generateSecret() {
    return `whsec_${crypto9.randomBytes(24).toString("hex")}`;
  }
  static create(orgId, url, events = ["*"], description = null, secret) {
    const now9 = /* @__PURE__ */ new Date();
    return new _WebhookEndpoint(
      crypto9.randomUUID(),
      orgId,
      url,
      secret || _WebhookEndpoint.generateSecret(),
      description,
      events.length > 0 ? events : ["*"],
      true,
      now9,
      now9
    );
  }
  matchesEvent(eventType) {
    if (!this.isActive) return false;
    for (const pattern of this.events) {
      if (pattern === "*" || pattern === eventType) return true;
      if (pattern.endsWith(".*")) {
        const prefix = pattern.slice(0, -1);
        if (eventType.startsWith(prefix)) return true;
      }
    }
    return false;
  }
};

// server/domain/entities/WebhookDelivery.ts
import crypto10 from "crypto";
var WebhookDelivery = class _WebhookDelivery {
  constructor(id, endpointId, orgId, eventId, eventType, payload, requestHeaders, responseStatus = null, responseBody = null, error = null, durationMs = null, status = "pending", attempts = 1, deliveredAt = null, createdAt = /* @__PURE__ */ new Date()) {
    this.id = id;
    this.endpointId = endpointId;
    this.orgId = orgId;
    this.eventId = eventId;
    this.eventType = eventType;
    this.payload = payload;
    this.requestHeaders = requestHeaders;
    this.responseStatus = responseStatus;
    this.responseBody = responseBody;
    this.error = error;
    this.durationMs = durationMs;
    this.status = status;
    this.attempts = attempts;
    this.deliveredAt = deliveredAt;
    this.createdAt = createdAt;
  }
  static create(endpointId, orgId, eventType, payload, requestHeaders = {}, eventId = null) {
    return new _WebhookDelivery(
      crypto10.randomUUID(),
      endpointId,
      orgId,
      eventId,
      eventType,
      payload,
      requestHeaders,
      null,
      null,
      null,
      null,
      "pending",
      1,
      null,
      /* @__PURE__ */ new Date()
    );
  }
};

// server/infrastructure/repositories/SqliteWebhookRepository.ts
var SqliteWebhookRepository = class {
  mapEndpoint(row) {
    let parsedEvents = ["*"];
    try {
      parsedEvents = JSON.parse(row.events);
      if (!Array.isArray(parsedEvents)) parsedEvents = ["*"];
    } catch {
      parsedEvents = ["*"];
    }
    return new WebhookEndpoint(
      row.id,
      row.org_id,
      row.url,
      row.secret,
      row.description,
      parsedEvents,
      row.is_active === 1,
      new Date(row.created_at),
      new Date(row.updated_at)
    );
  }
  mapDelivery(row) {
    let parsedPayload = {};
    let parsedHeaders = {};
    try {
      parsedPayload = JSON.parse(row.payload);
    } catch {
      parsedPayload = {};
    }
    try {
      parsedHeaders = JSON.parse(row.request_headers);
    } catch {
      parsedHeaders = {};
    }
    return new WebhookDelivery(
      row.id,
      row.endpoint_id,
      row.org_id,
      row.event_id,
      row.event_type,
      parsedPayload,
      parsedHeaders,
      row.response_status,
      row.response_body,
      row.error,
      row.duration_ms,
      row.status,
      row.attempts,
      row.delivered_at ? new Date(row.delivered_at) : null,
      new Date(row.created_at)
    );
  }
  async saveEndpoint(endpoint) {
    const stmt = db.prepare(`
      INSERT INTO webhook_endpoints (id, org_id, url, secret, description, events, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        url = excluded.url,
        secret = excluded.secret,
        description = excluded.description,
        events = excluded.events,
        is_active = excluded.is_active,
        updated_at = excluded.updated_at
      WHERE webhook_endpoints.org_id = excluded.org_id
    `);
    stmt.run(
      endpoint.id,
      endpoint.orgId,
      endpoint.url,
      endpoint.secret,
      endpoint.description,
      JSON.stringify(endpoint.events),
      endpoint.isActive ? 1 : 0,
      endpoint.createdAt.toISOString(),
      endpoint.updatedAt.toISOString()
    );
  }
  async findEndpointById(id, orgId) {
    const row = db.prepare("SELECT * FROM webhook_endpoints WHERE id = ? AND org_id = ?").get(id, orgId);
    return row ? this.mapEndpoint(row) : null;
  }
  async listEndpoints(orgId) {
    const rows = db.prepare("SELECT * FROM webhook_endpoints WHERE org_id = ? ORDER BY created_at DESC").all(orgId);
    return rows.map((r) => this.mapEndpoint(r));
  }
  async listActiveEndpointsForEvent(orgId, eventType) {
    const rows = db.prepare("SELECT * FROM webhook_endpoints WHERE org_id = ? AND is_active = 1 ORDER BY created_at ASC").all(orgId);
    const endpoints = rows.map((r) => this.mapEndpoint(r));
    return endpoints.filter((ep) => ep.matchesEvent(eventType));
  }
  async deleteEndpoint(id, orgId) {
    const res = db.prepare("DELETE FROM webhook_endpoints WHERE id = ? AND org_id = ?").run(id, orgId);
    return res.changes > 0;
  }
  async saveDelivery(delivery) {
    const stmt = db.prepare(`
      INSERT INTO webhook_deliveries (
        id, endpoint_id, org_id, event_id, event_type, payload,
        request_headers, response_status, response_body, error,
        duration_ms, status, attempts, delivered_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      delivery.id,
      delivery.endpointId,
      delivery.orgId,
      delivery.eventId,
      delivery.eventType,
      JSON.stringify(delivery.payload),
      JSON.stringify(delivery.requestHeaders),
      delivery.responseStatus,
      delivery.responseBody,
      delivery.error,
      delivery.durationMs,
      delivery.status,
      delivery.attempts,
      delivery.deliveredAt?.toISOString() ?? null,
      delivery.createdAt.toISOString()
    );
  }
  async updateDelivery(id, orgId, updates) {
    const sets = [];
    const values = [];
    if (updates.status !== void 0) {
      sets.push("status = ?");
      values.push(updates.status);
    }
    if (updates.responseStatus !== void 0) {
      sets.push("response_status = ?");
      values.push(updates.responseStatus);
    }
    if (updates.responseBody !== void 0) {
      sets.push("response_body = ?");
      values.push(updates.responseBody);
    }
    if (updates.error !== void 0) {
      sets.push("error = ?");
      values.push(updates.error);
    }
    if (updates.durationMs !== void 0) {
      sets.push("duration_ms = ?");
      values.push(updates.durationMs);
    }
    if (updates.attempts !== void 0) {
      sets.push("attempts = ?");
      values.push(updates.attempts);
    }
    if (updates.deliveredAt !== void 0) {
      sets.push("delivered_at = ?");
      values.push(updates.deliveredAt ? updates.deliveredAt.toISOString() : null);
    }
    if (sets.length === 0) return;
    values.push(id, orgId);
    db.prepare(`UPDATE webhook_deliveries SET ${sets.join(", ")} WHERE id = ? AND org_id = ?`).run(
      ...values
    );
  }
  async findDeliveryById(id, orgId) {
    const row = db.prepare("SELECT * FROM webhook_deliveries WHERE id = ? AND org_id = ?").get(id, orgId);
    return row ? this.mapDelivery(row) : null;
  }
  async listDeliveries(orgId, endpointId, limit = 50, offset = 0) {
    if (endpointId) {
      const rows2 = db.prepare(
        "SELECT * FROM webhook_deliveries WHERE endpoint_id = ? AND org_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?"
      ).all(endpointId, orgId, limit, offset);
      return rows2.map((r) => this.mapDelivery(r));
    }
    const rows = db.prepare(
      "SELECT * FROM webhook_deliveries WHERE org_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?"
    ).all(orgId, limit, offset);
    return rows.map((r) => this.mapDelivery(r));
  }
};

// server/infrastructure/repositories/PgWebhookRepository.ts
init_pg();
var PgWebhookRepository = class {
  mapEndpoint(row) {
    let parsedEvents = ["*"];
    if (Array.isArray(row.events)) {
      parsedEvents = row.events;
    } else {
      try {
        parsedEvents = JSON.parse(row.events);
      } catch {
        parsedEvents = ["*"];
      }
    }
    return new WebhookEndpoint(
      row.id,
      row.org_id,
      row.url,
      row.secret,
      row.description,
      parsedEvents,
      Boolean(row.is_active),
      new Date(row.created_at),
      new Date(row.updated_at)
    );
  }
  mapDelivery(row) {
    let parsedPayload = {};
    let parsedHeaders = {};
    if (typeof row.payload === "object" && row.payload !== null) {
      parsedPayload = row.payload;
    } else {
      try {
        parsedPayload = JSON.parse(row.payload);
      } catch {
        parsedPayload = {};
      }
    }
    if (typeof row.request_headers === "object" && row.request_headers !== null) {
      parsedHeaders = row.request_headers;
    } else {
      try {
        parsedHeaders = JSON.parse(row.request_headers);
      } catch {
        parsedHeaders = {};
      }
    }
    return new WebhookDelivery(
      row.id,
      row.endpoint_id,
      row.org_id,
      row.event_id,
      row.event_type,
      parsedPayload,
      parsedHeaders,
      row.response_status,
      row.response_body,
      row.error,
      row.duration_ms,
      row.status,
      row.attempts,
      row.delivered_at ? new Date(row.delivered_at) : null,
      new Date(row.created_at)
    );
  }
  async saveEndpoint(endpoint) {
    await pgExecutor.query(
      `INSERT INTO webhook_endpoints (id, org_id, url, secret, description, events, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT(id) DO UPDATE SET
         url = EXCLUDED.url,
         secret = EXCLUDED.secret,
         description = EXCLUDED.description,
         events = EXCLUDED.events,
         is_active = EXCLUDED.is_active,
         updated_at = EXCLUDED.updated_at
       WHERE webhook_endpoints.org_id = EXCLUDED.org_id`,
      [
        endpoint.id,
        endpoint.orgId,
        endpoint.url,
        endpoint.secret,
        endpoint.description,
        JSON.stringify(endpoint.events),
        endpoint.isActive ? 1 : 0,
        endpoint.createdAt.toISOString(),
        endpoint.updatedAt.toISOString()
      ]
    );
  }
  async findEndpointById(id, orgId) {
    const res = await pgExecutor.query(
      "SELECT * FROM webhook_endpoints WHERE id = $1 AND org_id = $2",
      [id, orgId]
    );
    return res.rows[0] ? this.mapEndpoint(res.rows[0]) : null;
  }
  async listEndpoints(orgId) {
    const res = await pgExecutor.query(
      "SELECT * FROM webhook_endpoints WHERE org_id = $1 ORDER BY created_at DESC",
      [orgId]
    );
    return res.rows.map((r) => this.mapEndpoint(r));
  }
  async listActiveEndpointsForEvent(orgId, eventType) {
    const res = await pgExecutor.query(
      "SELECT * FROM webhook_endpoints WHERE org_id = $1 AND (is_active = 1 OR is_active = true) ORDER BY created_at ASC",
      [orgId]
    );
    const endpoints = res.rows.map((r) => this.mapEndpoint(r));
    return endpoints.filter((ep) => ep.matchesEvent(eventType));
  }
  async deleteEndpoint(id, orgId) {
    const res = await pgExecutor.query(
      "DELETE FROM webhook_endpoints WHERE id = $1 AND org_id = $2",
      [id, orgId]
    );
    return (res.rowCount ?? 0) > 0;
  }
  async saveDelivery(delivery) {
    await pgExecutor.query(
      `INSERT INTO webhook_deliveries (
        id, endpoint_id, org_id, event_id, event_type, payload,
        request_headers, response_status, response_body, error,
        duration_ms, status, attempts, delivered_at, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        delivery.id,
        delivery.endpointId,
        delivery.orgId,
        delivery.eventId,
        delivery.eventType,
        JSON.stringify(delivery.payload),
        JSON.stringify(delivery.requestHeaders),
        delivery.responseStatus,
        delivery.responseBody,
        delivery.error,
        delivery.durationMs,
        delivery.status,
        delivery.attempts,
        delivery.deliveredAt ? delivery.deliveredAt.toISOString() : null,
        delivery.createdAt.toISOString()
      ]
    );
  }
  async updateDelivery(id, orgId, updates) {
    const sets = [];
    const values = [];
    let idx = 1;
    if (updates.status !== void 0) {
      sets.push(`status = $${idx++}`);
      values.push(updates.status);
    }
    if (updates.responseStatus !== void 0) {
      sets.push(`response_status = $${idx++}`);
      values.push(updates.responseStatus);
    }
    if (updates.responseBody !== void 0) {
      sets.push(`response_body = $${idx++}`);
      values.push(updates.responseBody);
    }
    if (updates.error !== void 0) {
      sets.push(`error = $${idx++}`);
      values.push(updates.error);
    }
    if (updates.durationMs !== void 0) {
      sets.push(`duration_ms = $${idx++}`);
      values.push(updates.durationMs);
    }
    if (updates.attempts !== void 0) {
      sets.push(`attempts = $${idx++}`);
      values.push(updates.attempts);
    }
    if (updates.deliveredAt !== void 0) {
      sets.push(`delivered_at = $${idx++}`);
      values.push(updates.deliveredAt ? updates.deliveredAt.toISOString() : null);
    }
    if (sets.length === 0) return;
    values.push(id, orgId);
    await pgExecutor.query(
      `UPDATE webhook_deliveries SET ${sets.join(", ")} WHERE id = $${idx++} AND org_id = $${idx++}`,
      values
    );
  }
  async findDeliveryById(id, orgId) {
    const res = await pgExecutor.query(
      "SELECT * FROM webhook_deliveries WHERE id = $1 AND org_id = $2",
      [id, orgId]
    );
    return res.rows[0] ? this.mapDelivery(res.rows[0]) : null;
  }
  async listDeliveries(orgId, endpointId, limit = 50, offset = 0) {
    if (endpointId) {
      const res2 = await pgExecutor.query(
        "SELECT * FROM webhook_deliveries WHERE endpoint_id = $1 AND org_id = $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4",
        [endpointId, orgId, limit, offset]
      );
      return res2.rows.map((r) => this.mapDelivery(r));
    }
    const res = await pgExecutor.query(
      "SELECT * FROM webhook_deliveries WHERE org_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [orgId, limit, offset]
    );
    return res.rows.map((r) => this.mapDelivery(r));
  }
};

// server/infrastructure/modules/workspaceModule.ts
function createWorkspaceModule(options2) {
  const isPostgres = options2?.isPostgres ?? Boolean(DATABASE_URL);
  const membershipRepository4 = isPostgres ? new PgMembershipRepository() : new SqliteMembershipRepository();
  const apiKeyRepository2 = isPostgres ? new PgApiKeyRepository() : new SqliteApiKeyRepository();
  const auditLogRepository2 = isPostgres ? new PgAuditLogRepository() : new SqliteAuditLogRepository();
  const webhookRepository2 = isPostgres ? new PgWebhookRepository() : new SqliteWebhookRepository();
  return {
    membershipRepository: membershipRepository4,
    apiKeyRepository: apiKeyRepository2,
    auditLogRepository: auditLogRepository2,
    webhookRepository: webhookRepository2
  };
}
var defaultWorkspaceModule = createWorkspaceModule();
var membershipRepository = defaultWorkspaceModule.membershipRepository;
var apiKeyRepository = defaultWorkspaceModule.apiKeyRepository;
var auditLogRepository = defaultWorkspaceModule.auditLogRepository;
var webhookRepository = defaultWorkspaceModule.webhookRepository;

// server/infrastructure/modules/systemModule.ts
init_config();

// server/domain/entities/OutboxEvent.ts
var OutboxEvent = class _OutboxEvent {
  constructor(id, aggregateType, aggregateId, eventType, payload, status = "pending", retryCount = 0, lastError = null, createdAt = /* @__PURE__ */ new Date(), publishedAt = null) {
    this.id = id;
    this.aggregateType = aggregateType;
    this.aggregateId = aggregateId;
    this.eventType = eventType;
    this.payload = payload;
    this.status = status;
    this.retryCount = retryCount;
    this.lastError = lastError;
    this.createdAt = createdAt;
    this.publishedAt = publishedAt;
  }
  static create(aggregateType, aggregateId, eventType, payload) {
    return new _OutboxEvent(
      globalThis.crypto.randomUUID(),
      aggregateType,
      aggregateId,
      eventType,
      payload
    );
  }
};

// server/infrastructure/repositories/SqliteOutboxRepository.ts
init_observability();
function toEntity13(r) {
  return new OutboxEvent(
    r.id,
    r.aggregate_type,
    r.aggregate_id,
    r.event_type,
    JSON.parse(r.payload),
    r.status,
    r.retry_count,
    r.last_error,
    new Date(r.created_at),
    r.published_at ? new Date(r.published_at) : null
  );
}
var SqliteOutboxRepository = class {
  hasExtendedColumns() {
    try {
      const cols = db.prepare("PRAGMA table_info(outbox_events)").all();
      return cols.some((c) => c.name === "locked_at") && cols.some((c) => c.name === "next_attempt_at");
    } catch {
      return false;
    }
  }
  async save(event) {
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
  async fetchPending(limit = 20) {
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    const rows = this.hasExtendedColumns() ? db.prepare(
      "SELECT * FROM outbox_events WHERE status = 'pending' AND (next_attempt_at IS NULL OR next_attempt_at <= ?) ORDER BY created_at ASC LIMIT ?"
    ).all(nowIso, limit) : db.prepare("SELECT * FROM outbox_events WHERE status = 'pending' ORDER BY created_at ASC LIMIT ?").all(limit);
    return rows.map(toEntity13);
  }
  async markProcessing(id, workerId = "relay") {
    const res = this.hasExtendedColumns() ? db.prepare(
      "UPDATE outbox_events SET status = 'processing', locked_by = ?, locked_at = ? WHERE id = ? AND status = 'pending'"
    ).run(workerId, (/* @__PURE__ */ new Date()).toISOString(), id) : db.prepare("UPDATE outbox_events SET status = 'processing' WHERE id = ? AND status = 'pending'").run(id);
    return res.changes > 0;
  }
  async markPublished(id) {
    if (this.hasExtendedColumns()) {
      db.prepare(
        "UPDATE outbox_events SET status = 'published', published_at = ?, locked_by = NULL, locked_at = NULL WHERE id = ?"
      ).run((/* @__PURE__ */ new Date()).toISOString(), id);
    } else {
      db.prepare(
        "UPDATE outbox_events SET status = 'published', published_at = ? WHERE id = ?"
      ).run((/* @__PURE__ */ new Date()).toISOString(), id);
    }
  }
  async markFailed(id, error, maxRetries = 5, nextAttemptAt) {
    const safeError = String(redactPII(error)).slice(0, 1e3);
    if (this.hasExtendedColumns()) {
      const nextIso = (nextAttemptAt ?? new Date(Date.now() + 5e3)).toISOString();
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
  async reclaimStaleProcessing(staleBeforeIso) {
    if (!this.hasExtendedColumns()) return 0;
    const res = db.prepare(
      "UPDATE outbox_events SET status = 'pending', locked_by = NULL, locked_at = NULL WHERE status = 'processing' AND locked_at IS NOT NULL AND locked_at < ?"
    ).run(staleBeforeIso);
    return res.changes;
  }
  async prunePublished(olderThanIso) {
    const res = db.prepare("DELETE FROM outbox_events WHERE status = 'published' AND published_at IS NOT NULL AND published_at < ?").run(olderThanIso);
    return res.changes;
  }
};

// server/infrastructure/repositories/PgOutboxRepository.ts
init_pg();
init_observability();
function toEntity14(r) {
  return new OutboxEvent(
    r.id,
    r.aggregate_type,
    r.aggregate_id,
    r.event_type,
    typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload,
    r.status,
    r.retry_count,
    r.last_error,
    new Date(r.created_at),
    r.published_at ? new Date(r.published_at) : null
  );
}
var PgOutboxRepository = class {
  constructor(db2) {
    this.db = db2 ?? pgExecutor;
  }
  async save(event) {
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
        event.publishedAt?.toISOString() ?? null
      ]
    );
  }
  async fetchPending(limit = 20) {
    const res = await this.db.query(
      "SELECT * FROM outbox_events WHERE status = 'pending' AND (next_attempt_at IS NULL OR next_attempt_at <= $1) ORDER BY created_at ASC LIMIT $2",
      [(/* @__PURE__ */ new Date()).toISOString(), limit]
    );
    return res.rows.map(toEntity14);
  }
  async markProcessing(id, workerId = "relay") {
    const res = await this.db.query(
      "UPDATE outbox_events SET status = 'processing', locked_by = $1, locked_at = $2 WHERE id = $3 AND status = 'pending'",
      [workerId, (/* @__PURE__ */ new Date()).toISOString(), id]
    );
    return (res.rowCount ?? 0) > 0;
  }
  async markPublished(id) {
    await this.db.query(
      "UPDATE outbox_events SET status = 'published', published_at = $1, locked_by = NULL, locked_at = NULL WHERE id = $2",
      [(/* @__PURE__ */ new Date()).toISOString(), id]
    );
  }
  async markFailed(id, error, maxRetries = 5, nextAttemptAt) {
    const safeError = String(redactPII(error)).slice(0, 1e3);
    const nextIso = (nextAttemptAt ?? new Date(Date.now() + 5e3)).toISOString();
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
  async reclaimStaleProcessing(staleBeforeIso) {
    const res = await this.db.query(
      "UPDATE outbox_events SET status = 'pending', locked_by = NULL, locked_at = NULL WHERE status = 'processing' AND locked_at IS NOT NULL AND locked_at < $1",
      [staleBeforeIso]
    );
    return res.rowCount ?? 0;
  }
  async prunePublished(olderThanIso) {
    const res = await this.db.query(
      "DELETE FROM outbox_events WHERE status = 'published' AND published_at IS NOT NULL AND published_at < $1",
      [olderThanIso]
    );
    return res.rowCount ?? 0;
  }
};

// server/infrastructure/repositories/SqliteComplianceRepository.ts
init_observability();
var SqliteComplianceRepository = class {
  async collectUserExport(userId, orgId) {
    let org = null;
    let subs = null;
    let keys = [];
    let auditLogs = [];
    try {
      const rawOrg = db.prepare("SELECT id, name, slug, plan, status, created_at FROM organizations WHERE id = ?").get(orgId);
      if (rawOrg) {
        org = {
          id: rawOrg.id,
          name: rawOrg.name,
          slug: rawOrg.slug,
          plan: rawOrg.plan,
          status: rawOrg.status,
          createdAt: rawOrg.created_at
        };
      }
    } catch {
    }
    try {
      const rawSubs = db.prepare("SELECT plan, status, provider, current_period_end, seats, created_at, updated_at FROM subscriptions WHERE org_id = ?").get(orgId);
      if (rawSubs) {
        subs = {
          plan: rawSubs.plan,
          status: rawSubs.status,
          provider: rawSubs.provider,
          currentPeriodEnd: rawSubs.current_period_end,
          seats: rawSubs.seats,
          createdAt: rawSubs.created_at,
          updatedAt: rawSubs.updated_at
        };
      }
    } catch {
    }
    try {
      const rawKeys = db.prepare("SELECT id, name, key_prefix, scopes, created_at, last_used_at, expires_at FROM api_keys WHERE user_id = ?").all(userId);
      keys = (rawKeys || []).map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.key_prefix,
        scopes: typeof k.scopes === "string" ? JSON.parse(k.scopes) : k.scopes,
        createdAt: k.created_at,
        lastUsedAt: k.last_used_at,
        expiresAt: k.expires_at
      }));
    } catch {
    }
    try {
      const rawAudit = db.prepare("SELECT id, timestamp, event, actor_id, org_id, details FROM audit_logs WHERE actor_id = ? ORDER BY timestamp DESC").all(userId);
      auditLogs = (rawAudit || []).map((a) => ({
        id: a.id,
        timestamp: a.timestamp,
        event: a.event,
        actorId: a.actor_id,
        orgId: a.org_id,
        details: typeof a.details === "string" ? JSON.parse(a.details) : a.details
      }));
    } catch {
    }
    return { org, subs, keys, audit: auditLogs };
  }
  async softDeleteUser(userId, deletedAt, purgeDueAt) {
    try {
      db.prepare("UPDATE users SET is_active = 0, deleted_at = ?, purge_due_at = ? WHERE id = ?").run(
        deletedAt.toISOString(),
        purgeDueAt.toISOString(),
        userId
      );
      return true;
    } catch {
      return false;
    }
  }
  async revokeUserTokens(userId) {
    try {
      db.prepare("DELETE FROM refresh_tokens WHERE user_id = ?").run(userId);
      db.prepare("DELETE FROM auth_tokens WHERE user_id = ?").run(userId);
    } catch {
    }
  }
  async anonymizeUserAuditLogs(userId, userEmail) {
    try {
      const logs = db.prepare("SELECT id, details FROM audit_logs WHERE actor_id = ?").all(userId);
      const updateStmt = db.prepare("UPDATE audit_logs SET actor_id = 'anonymized', details = ? WHERE id = ?");
      for (const log of logs) {
        let clean = log.details;
        try {
          clean = JSON.stringify(redactPII(JSON.parse(log.details)));
        } catch {
          clean = clean.replace(userEmail, "***");
        }
        updateStmt.run(clean, log.id);
      }
    } catch {
    }
  }
};

// server/infrastructure/repositories/PgComplianceRepository.ts
init_pg();
init_observability();
var PgComplianceRepository = class {
  async collectUserExport(userId, orgId) {
    let org = null;
    let subs = null;
    let keys = [];
    let auditLogs = [];
    try {
      const res = await pgExecutor.query(
        "SELECT id, name, slug, plan, status, created_at FROM organizations WHERE id = $1",
        [orgId]
      );
      const rawOrg = res.rows[0];
      if (rawOrg) {
        org = {
          id: rawOrg.id,
          name: rawOrg.name,
          slug: rawOrg.slug,
          plan: rawOrg.plan,
          status: rawOrg.status,
          createdAt: rawOrg.created_at
        };
      }
    } catch {
    }
    try {
      const res = await pgExecutor.query(
        "SELECT plan, status, provider, current_period_end, seats, created_at, updated_at FROM subscriptions WHERE org_id = $1",
        [orgId]
      );
      const rawSubs = res.rows[0];
      if (rawSubs) {
        subs = {
          plan: rawSubs.plan,
          status: rawSubs.status,
          provider: rawSubs.provider,
          currentPeriodEnd: rawSubs.current_period_end,
          seats: rawSubs.seats,
          createdAt: rawSubs.created_at,
          updatedAt: rawSubs.updated_at
        };
      }
    } catch {
    }
    try {
      const res = await pgExecutor.query(
        "SELECT id, name, key_prefix, scopes, created_at, last_used_at, expires_at FROM api_keys WHERE user_id = $1",
        [userId]
      );
      keys = (res.rows || []).map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.key_prefix,
        scopes: typeof k.scopes === "string" ? JSON.parse(k.scopes) : k.scopes,
        createdAt: k.created_at,
        lastUsedAt: k.last_used_at,
        expiresAt: k.expires_at
      }));
    } catch {
    }
    try {
      const res = await pgExecutor.query(
        "SELECT id, timestamp, event, actor_id, org_id, details FROM audit_logs WHERE actor_id = $1 ORDER BY timestamp DESC",
        [userId]
      );
      auditLogs = (res.rows || []).map((a) => ({
        id: a.id,
        timestamp: a.timestamp,
        event: a.event,
        actorId: a.actor_id,
        orgId: a.org_id,
        details: typeof a.details === "string" ? JSON.parse(a.details) : a.details
      }));
    } catch {
    }
    return { org, subs, keys, audit: auditLogs };
  }
  async softDeleteUser(userId, deletedAt, purgeDueAt) {
    try {
      await pgExecutor.query(
        "UPDATE users SET is_active = FALSE, deleted_at = $1, purge_due_at = $2 WHERE id = $3",
        [deletedAt.toISOString(), purgeDueAt.toISOString(), userId]
      );
      return true;
    } catch {
      return false;
    }
  }
  async revokeUserTokens(userId) {
    try {
      await pgExecutor.query("DELETE FROM refresh_tokens WHERE user_id = $1", [userId]);
      await pgExecutor.query("DELETE FROM auth_tokens WHERE user_id = $1", [userId]);
    } catch {
    }
  }
  async anonymizeUserAuditLogs(userId, userEmail) {
    try {
      const res = await pgExecutor.query(
        "SELECT id, details FROM audit_logs WHERE actor_id = $1",
        [userId]
      );
      for (const log of res.rows) {
        let clean = log.details;
        try {
          clean = JSON.stringify(redactPII(JSON.parse(log.details)));
        } catch {
          clean = clean.replace(userEmail, "***");
        }
        await pgExecutor.query(
          "UPDATE audit_logs SET actor_id = 'anonymized', details = $1 WHERE id = $2",
          [clean, log.id]
        );
      }
    } catch {
    }
  }
};

// server/infrastructure/repositories/SqliteIdempotencyStore.ts
function toRecord(row) {
  return {
    key: row.key,
    orgId: row.org_id,
    userId: row.user_id,
    requestPath: row.request_path,
    requestHash: row.request_hash,
    responseStatus: row.response_status,
    responseBody: row.response_body,
    status: row.status ?? "completed",
    createdAt: row.created_at,
    expiresAt: row.expires_at
  };
}
var SqliteIdempotencyStore = class {
  async get(key) {
    try {
      const row = db.prepare("SELECT * FROM idempotency_keys WHERE key = ?").get(key);
      return row ? toRecord(row) : null;
    } catch {
      return null;
    }
  }
  async tryReserve(record) {
    const nowIso = record.createdAt;
    db.prepare("DELETE FROM idempotency_keys WHERE key = ? AND expires_at <= ? AND (org_id = ? OR org_id IS NULL)").run(record.key, nowIso, record.orgId);
    const res = db.prepare(
      `INSERT OR IGNORE INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, 0, '', 'in_progress', ?, ?)`
    ).run(
      record.key,
      record.orgId,
      record.userId,
      record.requestPath,
      record.requestHash,
      record.createdAt,
      record.expiresAt
    );
    if (res.changes === 1) {
      return { outcome: "acquired" };
    }
    const existing = await this.get(record.key);
    if (existing) {
      return { outcome: "existing", record: existing };
    }
    return { outcome: "acquired" };
  }
  async release(key) {
    try {
      db.prepare("DELETE FROM idempotency_keys WHERE key = ? AND status = 'in_progress'").run(key);
    } catch {
    }
  }
  async pruneExpired(nowIso = (/* @__PURE__ */ new Date()).toISOString()) {
    try {
      const res = db.prepare("DELETE FROM idempotency_keys WHERE expires_at <= ?").run(nowIso);
      return res.changes;
    } catch {
      return 0;
    }
  }
  async upsert(record) {
    try {
      db.prepare(
        `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           response_status = excluded.response_status,
           response_body = excluded.response_body,
           status = excluded.status,
           expires_at = excluded.expires_at`
      ).run(
        record.key,
        record.orgId,
        record.userId,
        record.requestPath,
        record.requestHash,
        record.responseStatus,
        record.responseBody,
        record.status ?? "completed",
        record.createdAt,
        record.expiresAt
      );
    } catch {
    }
  }
};

// server/infrastructure/repositories/PgIdempotencyStore.ts
init_pg();
function toRecord2(row) {
  return {
    key: row.key,
    orgId: row.org_id,
    userId: row.user_id,
    requestPath: row.request_path,
    requestHash: row.request_hash,
    responseStatus: row.response_status,
    responseBody: row.response_body,
    status: row.status ?? "completed",
    createdAt: row.created_at,
    expiresAt: row.expires_at
  };
}
var PgIdempotencyStore = class {
  async get(key) {
    try {
      const result = await pgExecutor.query(
        "SELECT * FROM idempotency_keys WHERE key = $1",
        [key]
      );
      const row = result.rows[0];
      return row ? toRecord2(row) : null;
    } catch {
      return null;
    }
  }
  async tryReserve(record) {
    await pgExecutor.query(
      "DELETE FROM idempotency_keys WHERE key = $1 AND expires_at <= $2 AND (org_id = $3 OR org_id IS NULL)",
      [record.key, record.createdAt, record.orgId]
    );
    const res = await pgExecutor.query(
      `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, 0, '', 'in_progress', $6, $7)
       ON CONFLICT(key) DO NOTHING`,
      [
        record.key,
        record.orgId,
        record.userId,
        record.requestPath,
        record.requestHash,
        record.createdAt,
        record.expiresAt
      ]
    );
    if ((res.rowCount ?? 0) === 1) {
      return { outcome: "acquired" };
    }
    const existing = await this.get(record.key);
    if (existing) {
      return { outcome: "existing", record: existing };
    }
    return { outcome: "acquired" };
  }
  async release(key) {
    try {
      await pgExecutor.query("DELETE FROM idempotency_keys WHERE key = $1 AND status = 'in_progress'", [key]);
    } catch {
    }
  }
  async pruneExpired(nowIso = (/* @__PURE__ */ new Date()).toISOString()) {
    try {
      const res = await pgExecutor.query("DELETE FROM idempotency_keys WHERE expires_at <= $1", [nowIso]);
      return res.rowCount ?? 0;
    } catch {
      return 0;
    }
  }
  async upsert(record) {
    try {
      await pgExecutor.query(
        `INSERT INTO idempotency_keys (key, org_id, user_id, request_path, request_hash, response_status, response_body, status, created_at, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT(key) DO UPDATE SET
           response_status = EXCLUDED.response_status,
           response_body = EXCLUDED.response_body,
           status = EXCLUDED.status,
           expires_at = EXCLUDED.expires_at`,
        [
          record.key,
          record.orgId,
          record.userId,
          record.requestPath,
          record.requestHash,
          record.responseStatus,
          record.responseBody,
          record.status ?? "completed",
          record.createdAt,
          record.expiresAt
        ]
      );
    } catch {
    }
  }
};

// server/infrastructure/db/unitOfWork.ts
import { AsyncLocalStorage as AsyncLocalStorage3 } from "async_hooks";
init_pg();
init_observability();
function isRetryableDbError(err) {
  if (!err || typeof err !== "object") return false;
  const e = err;
  if (e.code === "40P01" || e.code === "40001" || e.code === "SQLITE_BUSY" || e.code === "SQLITE_LOCKED") {
    return true;
  }
  const msg = (e.message || "").toLowerCase();
  return msg.includes("deadlock detected") || msg.includes("database is locked") || msg.includes("could not serialize access");
}
function jitterDelayMs(attempt, baseMs = 25, maxMs = 500) {
  const exp = Math.min(maxMs, baseMs * Math.pow(2, attempt));
  return Math.floor(exp * (0.5 + Math.random() * 0.5));
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
var sqliteTxDepth = new AsyncLocalStorage3();
var SqliteUnitOfWork = class {
  constructor(sqliteDb = db, maxRetries = 3) {
    this.sqliteDb = sqliteDb;
    this.maxRetries = maxRetries;
    this.queueTail = Promise.resolve();
    this.savepointSeq = 0;
  }
  async run(work) {
    const currentDepth = sqliteTxDepth.getStore() ?? 0;
    if (currentDepth > 0) {
      const sp = `sp_${++this.savepointSeq}`;
      this.sqliteDb.exec(`SAVEPOINT ${sp}`);
      try {
        const result = await sqliteTxDepth.run(currentDepth + 1, work);
        this.sqliteDb.exec(`RELEASE SAVEPOINT ${sp}`);
        return result;
      } catch (err) {
        try {
          this.sqliteDb.exec(`ROLLBACK TO SAVEPOINT ${sp}`);
          this.sqliteDb.exec(`RELEASE SAVEPOINT ${sp}`);
        } catch {
        }
        throw err;
      }
    }
    let releaseGate;
    const prev = this.queueTail;
    this.queueTail = new Promise((resolve) => {
      releaseGate = resolve;
    });
    await prev;
    try {
      for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
        let started = false;
        try {
          this.sqliteDb.exec("BEGIN IMMEDIATE");
          started = true;
          const result = await sqliteTxDepth.run(1, work);
          this.sqliteDb.exec("COMMIT");
          return result;
        } catch (err) {
          if (started) {
            try {
              this.sqliteDb.exec("ROLLBACK");
            } catch {
            }
          }
          if (isRetryableDbError(err) && attempt < this.maxRetries) {
            const delay = jitterDelayMs(attempt);
            logger.warn("[uow:sqlite] retrying after transient lock/busy error", {
              attempt: attempt + 1,
              delayMs: delay,
              error: err.message
            });
            await sleep(delay);
            continue;
          }
          throw err;
        }
      }
      throw new Error("Unreachable UnitOfWork retry loop exit");
    } finally {
      releaseGate();
    }
  }
};
var PgUnitOfWork = class {
  constructor(poolFactory = getPgPool, maxRetries = 3) {
    this.poolFactory = poolFactory;
    this.maxRetries = maxRetries;
    this.savepointSeq = 0;
  }
  async run(work) {
    const existingClient = getActivePgClient();
    if (existingClient) {
      const sp = `sp_${++this.savepointSeq}`;
      await existingClient.query(`SAVEPOINT ${sp}`);
      try {
        const result = await work();
        await existingClient.query(`RELEASE SAVEPOINT ${sp}`);
        return result;
      } catch (err) {
        await existingClient.query(`ROLLBACK TO SAVEPOINT ${sp}`).catch(() => {
        });
        await existingClient.query(`RELEASE SAVEPOINT ${sp}`).catch(() => {
        });
        throw err;
      }
    }
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const client2 = await this.poolFactory().connect();
      let started = false;
      try {
        await client2.query("BEGIN");
        started = true;
        const result = await runWithPgClient(client2, work);
        await client2.query("COMMIT");
        return result;
      } catch (err) {
        if (started) {
          await client2.query("ROLLBACK").catch(() => {
          });
        }
        if (isRetryableDbError(err) && attempt < this.maxRetries) {
          const delay = jitterDelayMs(attempt);
          logger.warn("[uow:pg] retrying after deadlock/serialization failure", {
            attempt: attempt + 1,
            delayMs: delay,
            code: err.code,
            error: err.message
          });
          await sleep(delay);
          continue;
        }
        throw err;
      } finally {
        client2.release();
      }
    }
    throw new Error("Unreachable PgUnitOfWork retry loop exit");
  }
};

// server/infrastructure/outbox/OutboxRelay.ts
init_observability();
init_telemetry();
import crypto11 from "crypto";
var OutboxRelay = class {
  constructor(outboxRepository2, pollIntervalMs = 5e3, workerId) {
    this.outboxRepository = outboxRepository2;
    this.pollIntervalMs = pollIntervalMs;
    this.timer = null;
    this.running = false;
    this.handlers = /* @__PURE__ */ new Map();
    this.workerId = workerId ?? `outbox-${process.pid}-${crypto11.randomUUID().slice(0, 8)}`;
  }
  subscribe(eventType, handler2) {
    const list = this.handlers.get(eventType) || [];
    list.push(handler2);
    this.handlers.set(eventType, list);
  }
  async processPending(limit = 20) {
    if (this.running) return 0;
    this.running = true;
    let processed = 0;
    try {
      if (this.outboxRepository.reclaimStaleProcessing) {
        const staleBefore = new Date(Date.now() - 10 * 6e4).toISOString();
        const reclaimed = await this.outboxRepository.reclaimStaleProcessing(staleBefore).catch(() => 0);
        if (reclaimed > 0) {
          logger.warn("[outbox] reclaimed stale processing events", { count: reclaimed });
        }
      }
      const pending = await this.outboxRepository.fetchPending(limit);
      for (const event of pending) {
        const acquired = await this.outboxRepository.markProcessing(event.id, this.workerId);
        if (!acquired) continue;
        const traceId = typeof event.payload?._traceId === "string" && event.payload._traceId ? event.payload._traceId : `outbox-${event.id}`;
        await runWithTraceContext({ traceId, requestId: traceId }, async () => {
          await startSpan(
            `outbox.dispatch.${event.eventType}`,
            async (span) => {
              span.setAttribute("outbox.id", event.id);
              span.setAttribute("outbox.event_type", event.eventType);
              try {
                const listeners = [];
                for (const [pattern, handlers] of this.handlers.entries()) {
                  if (pattern === "*" || pattern === event.eventType || pattern.endsWith(".*") && event.eventType.startsWith(pattern.slice(0, -1))) {
                    listeners.push(...handlers);
                  }
                }
                for (const handler2 of listeners) {
                  await handler2(event);
                }
                await this.outboxRepository.markPublished(event.id);
                processed++;
              } catch (err) {
                const nextRetryAttempt = event.retryCount + 1;
                const baseDelayMs = Math.min(2 ** nextRetryAttempt * 2e3, 15 * 6e4);
                const jitteredDelayMs = Math.round(baseDelayMs * (0.5 + Math.random()));
                const nextAttemptAt = new Date(Date.now() + jitteredDelayMs);
                logger.error("[outbox] dispatch failed", {
                  id: event.id,
                  eventType: event.eventType,
                  retryCount: nextRetryAttempt,
                  nextAttemptAt: nextAttemptAt.toISOString(),
                  error: err.message
                });
                await this.outboxRepository.markFailed(event.id, err.message ?? "Unknown error", 5, nextAttemptAt);
              }
            },
            { "outbox.event_type": event.eventType }
          );
        });
      }
      if (this.outboxRepository.prunePublished) {
        const cutoff = new Date(Date.now() - 7 * 24 * 36e5).toISOString();
        await this.outboxRepository.prunePublished(cutoff).catch(() => {
        });
      }
    } finally {
      this.running = false;
    }
    return processed;
  }
  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      this.processPending().catch(
        (err) => logger.error("[outbox] loop error", { error: err.message })
      );
    }, this.pollIntervalMs);
    this.timer.unref();
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
};

// server/infrastructure/mailer.ts
init_observability();
init_config();
import fs3 from "fs";
import path3 from "path";
import { Resend } from "resend";
init_telemetry();
var resendCircuit = getOrCreateCircuitBreaker("resend", {
  failureThreshold: 5,
  resetTimeoutMs: 3e4
});
var LogMailer = class {
  async send(email) {
    const dir = path3.join(DATA_DIR || path3.join(process.cwd(), "data"), "outbox");
    await fs3.promises.mkdir(dir, { recursive: true });
    const file = path3.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2)}.eml`);
    await fs3.promises.writeFile(
      file,
      `To: ${email.to}
Subject: ${email.subject}
Date: ${(/* @__PURE__ */ new Date()).toUTCString()}

${email.text}
`,
      "utf8"
    );
    logger.info("[mail] queued to outbox", { to: email.to, subject: email.subject, file });
  }
};
var ResendMailer = class {
  constructor(apiKey = RESEND_API_KEY, from = MAIL_FROM, customClient) {
    if (!apiKey && !customClient) {
      throw new Error("RESEND_API_KEY is required for ResendMailer");
    }
    this.resend = customClient ?? new Resend(apiKey);
    this.from = from;
  }
  async send(email) {
    await startSpan(
      "mail.resend.send",
      async () => {
        await resendCircuit.execute(async () => {
          const { data, error } = await this.resend.emails.send({
            from: this.from,
            to: email.to,
            subject: email.subject,
            text: email.text,
            html: email.html
          });
          if (error) {
            logger.error("[mail] resend send failed", { error: error.message, to: email.to });
            throw new Error(`Resend email delivery failed: ${error.message}`);
          }
          logger.info("[mail] sent via resend", { id: data?.id, to: email.to, subject: email.subject });
        });
      },
      { "peer.service": "resend" }
    );
  }
};
function createMailer() {
  if (MAILER_DRIVER === "resend" && RESEND_API_KEY) {
    return new ResendMailer();
  }
  return new LogMailer();
}

// server/infrastructure/storage.ts
init_observability();
init_config();
import fs4 from "fs";
import path4 from "path";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
var LocalStorage = class {
  constructor(baseDir = path4.resolve(DATA_DIR || path4.resolve(process.cwd(), "data"), "uploads"), appUrl = APP_URL) {
    this.baseDir = baseDir;
    this.appUrl = appUrl.replace(/\/+$/, "");
  }
  resolvePath(key) {
    if (!key || key.includes("\0")) {
      throw new Error("Invalid storage key");
    }
    const base = path4.resolve(this.baseDir);
    const normalizedKey = key.replace(/^(\.\.(\/|\\|$))+/, "").replace(/^\/+/, "");
    const resolved = path4.resolve(base, normalizedKey);
    if (resolved !== base && !resolved.startsWith(base + path4.sep)) {
      throw new Error("Invalid storage key: path traversal detected");
    }
    return resolved;
  }
  async put(key, buffer, _mimeType) {
    const filePath = this.resolvePath(key);
    fs4.mkdirSync(path4.dirname(filePath), { recursive: true });
    fs4.writeFileSync(filePath, buffer);
    logger.debug("[storage:local] wrote file", { key, size: buffer.length });
    return this.getUrl(key);
  }
  async getUrl(key) {
    const safeKey = key.replace(/^\/+/, "");
    return `${this.appUrl}/uploads/${safeKey}`;
  }
  async delete(key) {
    const filePath = this.resolvePath(key);
    if (fs4.existsSync(filePath)) {
      fs4.unlinkSync(filePath);
      logger.debug("[storage:local] deleted file", { key });
    }
  }
};
var S3Storage = class {
  constructor(opts, customClient) {
    this.bucket = opts?.bucket ?? S3_BUCKET;
    this.region = opts?.region ?? S3_REGION;
    this.endpoint = opts?.endpoint ?? S3_ENDPOINT;
    if (!this.bucket) {
      throw new Error("S3_BUCKET is required for S3Storage");
    }
    if (customClient) {
      this.client = customClient;
    } else {
      const accessKeyId = opts?.accessKeyId ?? AWS_ACCESS_KEY_ID;
      const secretAccessKey = opts?.secretAccessKey ?? AWS_SECRET_ACCESS_KEY;
      const hasCredentials = Boolean(accessKeyId && secretAccessKey);
      this.client = new S3Client({
        region: this.region,
        endpoint: this.endpoint || void 0,
        credentials: hasCredentials ? { accessKeyId, secretAccessKey } : void 0
      });
    }
  }
  async put(key, buffer, mimeType) {
    const safeKey = key.replace(/^\/+/, "");
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: safeKey,
        Body: buffer,
        ContentType: mimeType
      })
    );
    logger.info("[storage:s3] uploaded object", { bucket: this.bucket, key: safeKey });
    return this.getUrl(safeKey);
  }
  async getUrl(key) {
    const safeKey = key.replace(/^\/+/, "");
    if (this.endpoint) {
      const cleanEndpoint = this.endpoint.replace(/\/+$/, "");
      return `${cleanEndpoint}/${this.bucket}/${safeKey}`;
    }
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${safeKey}`;
  }
  async delete(key) {
    const safeKey = key.replace(/^\/+/, "");
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: safeKey
      })
    );
    logger.info("[storage:s3] deleted object", { bucket: this.bucket, key: safeKey });
  }
};
function createStorage() {
  if (STORAGE_DRIVER === "s3" && S3_BUCKET) {
    return new S3Storage();
  }
  return new LocalStorage();
}

// server/infrastructure/cache.ts
init_redis();
init_observability();
var InMemoryCache = class {
  constructor(maxEntries = 2e3) {
    this.maxEntries = maxEntries;
    this.store = /* @__PURE__ */ new Map();
    this.inFlight = /* @__PURE__ */ new Map();
    this.hits = 0;
    this.misses = 0;
  }
  async get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    if (Date.now() >= entry.expiresAt) {
      this.store.delete(key);
      this.misses += 1;
      return null;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits += 1;
    return JSON.parse(entry.serialized);
  }
  async set(key, value, ttlSeconds) {
    if (ttlSeconds <= 0) return;
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== void 0) this.store.delete(oldestKey);
    }
    this.store.set(key, {
      serialized: JSON.stringify(value),
      expiresAt: Date.now() + ttlSeconds * 1e3
    });
  }
  async del(key) {
    this.store.delete(key);
  }
  async getOrSet(key, ttlSeconds, loader) {
    const cached = await this.get(key);
    if (cached !== null) return cached;
    const existingFlight = this.inFlight.get(key);
    if (existingFlight) return existingFlight;
    const promise = (async () => {
      try {
        const fresh = await loader();
        await this.set(key, fresh, ttlSeconds);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();
    this.inFlight.set(key, promise);
    return promise;
  }
  async invalidatePrefix(prefix) {
    for (const k of this.store.keys()) {
      if (k.startsWith(prefix)) this.store.delete(k);
    }
  }
  getStats() {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Number((this.hits / total).toFixed(4)) : 0
    };
  }
  clear() {
    this.store.clear();
    this.inFlight.clear();
    this.hits = 0;
    this.misses = 0;
  }
};
var RedisCache = class {
  constructor() {
    this.inFlight = /* @__PURE__ */ new Map();
    this.prefix = "cache:";
    this.hits = 0;
    this.misses = 0;
  }
  async get(key) {
    const redis = getRedisClient();
    if (!redis) {
      this.misses += 1;
      return null;
    }
    try {
      const raw = await redis.get(this.prefix + key);
      if (raw === null) {
        this.misses += 1;
        return null;
      }
      this.hits += 1;
      return JSON.parse(raw);
    } catch (err) {
      logger.warn("[cache:redis] get failed (fail-soft)", { error: err.message });
      this.misses += 1;
      return null;
    }
  }
  async set(key, value, ttlSeconds) {
    if (ttlSeconds <= 0) return;
    const redis = getRedisClient();
    if (!redis) return;
    try {
      await redis.set(this.prefix + key, JSON.stringify(value), "EX", Math.ceil(ttlSeconds));
    } catch (err) {
      logger.warn("[cache:redis] set failed (fail-soft)", { error: err.message });
    }
  }
  async del(key) {
    const redis = getRedisClient();
    if (!redis) return;
    try {
      await redis.del(this.prefix + key);
    } catch (err) {
      logger.warn("[cache:redis] del failed (fail-soft)", { error: err.message });
    }
  }
  async getOrSet(key, ttlSeconds, loader) {
    const cached = await this.get(key);
    if (cached !== null) return cached;
    const existingFlight = this.inFlight.get(key);
    if (existingFlight) return existingFlight;
    const promise = (async () => {
      try {
        const fresh = await loader();
        await this.set(key, fresh, ttlSeconds);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();
    this.inFlight.set(key, promise);
    return promise;
  }
  async invalidatePrefix(prefix) {
    const redis = getRedisClient();
    if (!redis) return;
    try {
      let cursor = "0";
      const pattern = `${this.prefix}${prefix}*`;
      do {
        const [nextCursor, keys] = await redis.scan(cursor, "MATCH", pattern, "COUNT", 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== "0");
    } catch (err) {
      logger.warn("[cache:redis] invalidatePrefix failed", { error: err.message });
    }
  }
  getStats() {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Number((this.hits / total).toFixed(4)) : 0
    };
  }
};
function createCache() {
  return getRedisClient() ? new RedisCache() : new InMemoryCache();
}

// server/infrastructure/queue.ts
import crypto12 from "crypto";
init_observability();
init_telemetry();
init_config();
function now5() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function computeRetryDelayMs(attempt, retryAfterSec) {
  if (retryAfterSec && Number.isFinite(retryAfterSec) && retryAfterSec > 0) {
    return Math.min(retryAfterSec * 1e3, 60 * 6e4);
  }
  const baseMs = Math.min(2 ** attempt, 60) * 6e4;
  return Math.max(1e3, Math.round(baseMs * (0.5 + Math.random())));
}
function sanitizeJobError(err) {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  return String(redactPII(raw)).slice(0, 1e3);
}
var JobQueue = class {
  constructor(mailer2, handlers = {}, workerId, limits) {
    this.mailer = mailer2;
    this.handlers = handlers;
    this.timer = null;
    this.running = false;
    this.workerId = workerId ?? `worker-${process.pid}-${crypto12.randomUUID().slice(0, 8)}`;
    this.maxDepth = limits?.maxDepth ?? QUEUE_MAX_DEPTH;
    this.maxOrgDepth = limits?.maxOrgDepth ?? QUEUE_MAX_ORG_DEPTH;
    this.concurrency = Math.max(1, limits?.concurrency ?? QUEUE_WORKER_CONCURRENCY);
    this.handlers["email.send"] ??= async (p) => {
      await this.mailer.send(p);
    };
    this.handlers["billing.dunning"] ??= async (p) => {
      let subject = "";
      let text = "";
      if (p.day === 0) {
        subject = "Action Required: Payment Failed (7-Day Grace Period Active)";
        text = `Your subscription payment failed. Your workspace keeps working during a 7-day grace period. Please update your payment method: ${APP_URL}/billing`;
      } else if (p.day === 3) {
        subject = "Reminder: 4 Days Remaining on Your Workspace Grace Period";
        text = `Your payment is still pending. 4 days remain before your workspace access is suspended. Please update your payment method: ${APP_URL}/billing`;
      } else {
        subject = "Workspace Suspended: Grace Period Expired";
        text = `Your 7-day grace period has expired and paid workspace access has been suspended. Please update your payment method to restore access: ${APP_URL}/billing`;
      }
      await this.mailer.send({ to: p.email, subject, text });
    };
    this.handlers["user.purge"] ??= async (p) => {
      hardPurgeUser(p.userId);
    };
  }
  register(type, handler2) {
    this.handlers[type] = handler2;
  }
  hasExtendedColumns() {
    try {
      const cols = db.prepare("PRAGMA table_info(jobs)").all();
      return cols.some((c) => c.name === "org_id") && cols.some((c) => c.name === "expires_at");
    } catch {
      return false;
    }
  }
  async enqueue(type, payload, opts = {}) {
    const orgId = opts.orgId ?? (typeof payload.orgId === "string" ? payload.orgId : null);
    const totalPending = this.pendingCount();
    if (totalPending >= this.maxDepth) {
      logger.warn("[jobs] backpressure rejected enqueue (global cap reached)", {
        type,
        totalPending,
        maxDepth: this.maxDepth
      });
      throw new QueueBackpressureError("Job queue is saturated; please retry shortly.", 503, 15);
    }
    const extended = this.hasExtendedColumns();
    if (extended && orgId) {
      const orgRow = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE org_id = ? AND status IN ('queued','running')").get(orgId);
      if (orgRow.n >= this.maxOrgDepth) {
        logger.warn("[jobs] backpressure rejected enqueue (tenant cap reached)", {
          type,
          orgId,
          orgPending: orgRow.n,
          maxOrgDepth: this.maxOrgDepth
        });
        throw new QueueBackpressureError("Workspace job queue quota exceeded; please retry shortly.", 429, 10);
      }
    }
    const at = (opts.runAt ?? /* @__PURE__ */ new Date()).toISOString();
    const expiresAt = opts.deadlineMs ? new Date(Date.now() + opts.deadlineMs).toISOString() : null;
    const activeCtx = getTraceContext();
    const traceId = payload._traceId || activeCtx?.traceId || crypto12.randomUUID().replace(/-/g, "");
    const payloadWithTrace = { ...payload, _traceId: traceId };
    let res;
    if (extended) {
      res = db.prepare(
        "INSERT INTO jobs (type, payload, status, org_id, run_at, expires_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, NULL, NULL, NULL, ?, ?)"
      ).run(type, JSON.stringify(payloadWithTrace), "queued", orgId, at, expiresAt, opts.maxAttempts ?? 5, now5(), now5());
    } else {
      res = db.prepare(
        "INSERT INTO jobs (type, payload, status, run_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, NULL, NULL, NULL, ?, ?)"
      ).run(type, JSON.stringify(payloadWithTrace), "queued", at, opts.maxAttempts ?? 5, now5(), now5());
    }
    logger.debug("[jobs] enqueued", { type, id: res.lastInsertRowid, orgId, traceId });
    return Number(res.lastInsertRowid);
  }
  /**
   * Atomically claims the next due job for this worker instance.
   */
  claimNextJob() {
    const currentTime = now5();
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
    return claimStmt.get(this.workerId, currentTime, currentTime, currentTime);
  }
  async executeJob(job) {
    if (job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) {
      db.prepare(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
      ).run("Job exceeded overall deadline (expires_at)", now5(), job.id, this.workerId);
      logger.error("[jobs] dead (deadline exceeded)", { id: job.id, type: job.type });
      return false;
    }
    const handler2 = this.handlers[job.type];
    if (!handler2) {
      db.prepare(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
      ).run(`no handler for type "${job.type}"`, now5(), job.id, this.workerId);
      return false;
    }
    const rawPayload = JSON.parse(job.payload);
    const traceId = rawPayload && typeof rawPayload === "object" && rawPayload._traceId ? String(rawPayload._traceId) : `job-${job.id}`;
    let completed = false;
    await runWithTraceContext({ traceId, requestId: traceId }, async () => {
      await startSpan(
        `job.execute.${job.type}`,
        async (span) => {
          span.setAttribute("job.id", job.id);
          span.setAttribute("job.type", job.type);
          span.setAttribute("job.attempt", job.attempts + 1);
          try {
            await handler2(rawPayload);
            const res = db.prepare("UPDATE jobs SET status = 'done', locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND locked_by = ?").run(now5(), job.id, this.workerId);
            if (res.changes === 0) {
              logger.warn("[jobs] lease lost before completion fence", { id: job.id, workerId: this.workerId });
            } else {
              completed = true;
            }
          } catch (err) {
            const jobErr = err;
            const attempts = job.attempts + 1;
            const safeError = sanitizeJobError(err);
            const deadlineExceeded = Boolean(job.expires_at && new Date(job.expires_at).getTime() <= Date.now());
            const shouldParkDead = Boolean(jobErr?.nonRetryable) || deadlineExceeded || attempts >= job.max_attempts;
            if (shouldParkDead) {
              db.prepare(
                "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, attempts = ?, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
              ).run(attempts, safeError, now5(), job.id, this.workerId);
              logger.error("[jobs] dead", {
                id: job.id,
                type: job.type,
                traceId,
                nonRetryable: Boolean(jobErr?.nonRetryable),
                error: safeError
              });
            } else {
              const delayMs = computeRetryDelayMs(attempts, jobErr?.retryAfterSec);
              const nextRun = new Date(Date.now() + delayMs).toISOString();
              db.prepare(
                "UPDATE jobs SET status = 'queued', locked_by = NULL, locked_at = NULL, attempts = ?, run_at = ?, last_error = ?, updated_at = ? WHERE id = ? AND locked_by = ?"
              ).run(attempts, nextRun, safeError, now5(), job.id, this.workerId);
              logger.warn("[jobs] retry scheduled", {
                id: job.id,
                type: job.type,
                attempt: attempts,
                delayMs,
                traceId
              });
            }
          }
        },
        { "job.type": job.type }
      );
    });
    return completed;
  }
  /** Process due jobs with bounded concurrency. Public so tests/cron can drive it manually. */
  async processDue(batchLimit = 20) {
    if (this.running) return 0;
    this.running = true;
    try {
      const zombieCutoff = new Date(Date.now() - 10 * 6e4).toISOString();
      db.prepare(
        "UPDATE jobs SET status = 'queued', attempts = attempts + 1, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE status = 'running' AND (updated_at < ? OR locked_at < ?)"
      ).run(now5(), zombieCutoff, zombieCutoff);
      const claimed = [];
      for (let i = 0; i < batchLimit; i++) {
        const job = this.claimNextJob();
        if (!job) break;
        claimed.push(job);
      }
      if (claimed.length === 0) {
        db.prepare("DELETE FROM jobs WHERE status = 'done' AND updated_at < ?").run(new Date(Date.now() - 7 * 24 * 36e5).toISOString());
        return 0;
      }
      const semaphore = new Semaphore(this.concurrency);
      const results = await Promise.all(
        claimed.map((job) => semaphore.run(() => this.executeJob(job)))
      );
      const done = results.filter(Boolean).length;
      db.prepare("DELETE FROM jobs WHERE status = 'done' AND updated_at < ?").run(new Date(Date.now() - 7 * 24 * 36e5).toISOString());
      return done;
    } finally {
      this.running = false;
    }
  }
  startWorker(intervalMs = 1e4) {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.processDue().catch((e) => logger.error("[jobs] worker tick failed", { error: e.message }));
    }, intervalMs);
    this.timer.unref?.();
    logger.info("[jobs] worker started", { workerId: this.workerId, intervalMs, concurrency: this.concurrency });
  }
  stopWorker() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  pendingCount() {
    const r = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE status IN ('queued','running')").get();
    return r.n;
  }
  getStats() {
    const rows = db.prepare("SELECT status, COUNT(*) AS n FROM jobs WHERE status IN ('queued','running','dead') GROUP BY status").all();
    const map = new Map(rows.map((r) => [r.status, r.n]));
    const oldest = db.prepare("SELECT MIN(created_at) AS ts FROM jobs WHERE status = 'queued'").get();
    const oldestQueuedAgeMs = oldest?.ts ? Math.max(0, Date.now() - new Date(oldest.ts).getTime()) : 0;
    return {
      pending: map.get("queued") ?? 0,
      running: map.get("running") ?? 0,
      dead: map.get("dead") ?? 0,
      oldestQueuedAgeMs
    };
  }
  listDeadJobs(limit = 50, orgId) {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const extended = this.hasExtendedColumns();
    const rows = extended && orgId ? db.prepare("SELECT * FROM jobs WHERE status = 'dead' AND org_id = ? ORDER BY updated_at DESC LIMIT ?").all(orgId, safeLimit) : db.prepare("SELECT * FROM jobs WHERE status = 'dead' ORDER BY updated_at DESC LIMIT ?").all(safeLimit);
    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      orgId: r.org_id ?? null,
      attempts: r.attempts,
      maxAttempts: r.max_attempts,
      lastError: r.last_error,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  }
  replayDeadJob(id, orgId) {
    const extended = this.hasExtendedColumns();
    const res = extended && orgId ? db.prepare(
      "UPDATE jobs SET status = 'queued', attempts = 0, run_at = ?, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND status = 'dead' AND org_id = ?"
    ).run(now5(), now5(), id, orgId) : db.prepare(
      "UPDATE jobs SET status = 'queued', attempts = 0, run_at = ?, locked_by = NULL, locked_at = NULL, updated_at = ? WHERE id = ? AND status = 'dead'"
    ).run(now5(), now5(), id);
    return res.changes > 0;
  }
};
function hardPurgeUser(userId) {
  try {
    db.prepare("DELETE FROM api_keys WHERE user_id = ?").run(userId);
  } catch {
  }
  try {
    db.prepare("DELETE FROM users WHERE id = ?").run(userId);
  } catch {
  }
  logger.info("[jobs] GDPR hard purge completed for user", { userId });
}

// server/infrastructure/pgQueue.ts
init_pg();
init_observability();
init_telemetry();
init_config();
import crypto13 from "crypto";
function now6() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
var PgJobQueue = class {
  constructor(mailer2, handlers = {}, workerId, db2 = pgExecutor, limits) {
    this.mailer = mailer2;
    this.handlers = handlers;
    this.db = db2;
    this.timer = null;
    this.running = false;
    this.workerId = workerId ?? `pg-worker-${process.pid}-${crypto13.randomUUID().slice(0, 8)}`;
    this.maxDepth = limits?.maxDepth ?? QUEUE_MAX_DEPTH;
    this.maxOrgDepth = limits?.maxOrgDepth ?? QUEUE_MAX_ORG_DEPTH;
    this.concurrency = Math.max(1, limits?.concurrency ?? QUEUE_WORKER_CONCURRENCY);
    this.handlers["email.send"] ??= async (p) => {
      await this.mailer.send(p);
    };
    this.handlers["billing.dunning"] ??= async (p) => {
      const subject = p.day === 0 ? "Action Required: Payment Failed (7-Day Grace Period Active)" : p.day === 3 ? "Reminder: 4 Days Remaining on Your Workspace Grace Period" : "Workspace Suspended: Grace Period Expired";
      const text = `Please update your payment method: ${APP_URL}/billing`;
      await this.mailer.send({ to: p.email, subject, text });
    };
    this.handlers["user.purge"] ??= async (p) => {
      await this.db.query("DELETE FROM api_keys WHERE user_id = $1", [p.userId]).catch(() => {
      });
      await this.db.query("DELETE FROM users WHERE id = $1", [p.userId]).catch(() => {
      });
      logger.info("[pg-jobs] GDPR hard purge completed for user", { userId: p.userId });
    };
  }
  register(type, handler2) {
    this.handlers[type] = handler2;
  }
  async enqueue(type, payload, opts = {}) {
    const orgId = opts.orgId ?? (typeof payload.orgId === "string" ? payload.orgId : null);
    const totalRes = await this.db.query(
      "SELECT COUNT(*) AS n FROM jobs WHERE status IN ('queued','running')"
    );
    const totalPending = Number(totalRes.rows[0]?.n ?? 0);
    if (totalPending >= this.maxDepth) {
      logger.warn("[pg-jobs] backpressure rejected enqueue (global cap)", { type, totalPending, maxDepth: this.maxDepth });
      throw new QueueBackpressureError("Job queue is saturated; please retry shortly.", 503, 15);
    }
    if (orgId) {
      const orgRes = await this.db.query(
        "SELECT COUNT(*) AS n FROM jobs WHERE org_id = $1 AND status IN ('queued','running')",
        [orgId]
      );
      const orgPending = Number(orgRes.rows[0]?.n ?? 0);
      if (orgPending >= this.maxOrgDepth) {
        logger.warn("[pg-jobs] backpressure rejected enqueue (tenant cap)", { type, orgId, orgPending });
        throw new QueueBackpressureError("Workspace job queue quota exceeded; please retry shortly.", 429, 10);
      }
    }
    const at = (opts.runAt ?? /* @__PURE__ */ new Date()).toISOString();
    const expiresAt = opts.deadlineMs ? new Date(Date.now() + opts.deadlineMs).toISOString() : null;
    const activeCtx = getTraceContext();
    const traceId = payload._traceId || activeCtx?.traceId || crypto13.randomUUID().replace(/-/g, "");
    const payloadWithTrace = { ...payload, _traceId: traceId };
    const res = await this.db.query(
      `INSERT INTO jobs (type, payload, status, org_id, run_at, expires_at, attempts, max_attempts, last_error, locked_by, locked_at, created_at, updated_at)
       VALUES ($1, $2, 'queued', $3, $4, $5, 0, $6, NULL, NULL, NULL, $7, $8)
       RETURNING id`,
      [type, JSON.stringify(payloadWithTrace), orgId, at, expiresAt, opts.maxAttempts ?? 5, now6(), now6()]
    );
    const id = Number(res.rows[0]?.id ?? 0);
    logger.debug("[pg-jobs] enqueued", { type, id, orgId, traceId });
    return id;
  }
  /**
   * Lock-free multi-worker claim using PostgreSQL `FOR UPDATE SKIP LOCKED`.
   */
  async claimNextJob() {
    const ts = now6();
    const res = await this.db.query(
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
  async executeJob(job) {
    if (job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) {
      await this.db.query(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = $1, updated_at = $2 WHERE id = $3 AND locked_by = $4",
        ["Job exceeded overall deadline (expires_at)", now6(), job.id, this.workerId]
      );
      return false;
    }
    const handler2 = this.handlers[job.type];
    if (!handler2) {
      await this.db.query(
        "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, last_error = $1, updated_at = $2 WHERE id = $3 AND locked_by = $4",
        [`no handler for type "${job.type}"`, now6(), job.id, this.workerId]
      );
      return false;
    }
    const rawPayload = typeof job.payload === "string" ? JSON.parse(job.payload) : job.payload;
    const traceId = rawPayload && typeof rawPayload === "object" && rawPayload._traceId ? String(rawPayload._traceId) : `job-${job.id}`;
    let completed = false;
    await runWithTraceContext({ traceId, requestId: traceId }, async () => {
      await startSpan(
        `job.execute.${job.type}`,
        async (span) => {
          span.setAttribute("job.id", job.id);
          span.setAttribute("job.type", job.type);
          span.setAttribute("job.attempt", job.attempts + 1);
          try {
            await handler2(rawPayload);
            const res = await this.db.query(
              "UPDATE jobs SET status = 'done', locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND locked_by = $3",
              [now6(), job.id, this.workerId]
            );
            if ((res.rowCount ?? 0) === 0) {
              logger.warn("[pg-jobs] lease lost before completion fence", { id: job.id, workerId: this.workerId });
            } else {
              completed = true;
            }
          } catch (err) {
            const jobErr = err;
            const attempts = job.attempts + 1;
            const safeError = sanitizeJobError(err);
            const deadlineExceeded = Boolean(job.expires_at && new Date(job.expires_at).getTime() <= Date.now());
            const shouldParkDead = Boolean(jobErr?.nonRetryable) || deadlineExceeded || attempts >= job.max_attempts;
            if (shouldParkDead) {
              await this.db.query(
                "UPDATE jobs SET status = 'dead', locked_by = NULL, locked_at = NULL, attempts = $1, last_error = $2, updated_at = $3 WHERE id = $4 AND locked_by = $5",
                [attempts, safeError, now6(), job.id, this.workerId]
              );
              logger.error("[pg-jobs] dead", { id: job.id, type: job.type, traceId, error: safeError });
            } else {
              const delayMs = computeRetryDelayMs(attempts, jobErr?.retryAfterSec);
              const nextRun = new Date(Date.now() + delayMs).toISOString();
              await this.db.query(
                "UPDATE jobs SET status = 'queued', locked_by = NULL, locked_at = NULL, attempts = $1, run_at = $2, last_error = $3, updated_at = $4 WHERE id = $5 AND locked_by = $6",
                [attempts, nextRun, safeError, now6(), job.id, this.workerId]
              );
              logger.warn("[pg-jobs] retry scheduled", { id: job.id, type: job.type, attempt: attempts, delayMs, traceId });
            }
          }
        },
        { "job.type": job.type }
      );
    });
    return completed;
  }
  async processDue(batchLimit = 20) {
    if (this.running) return 0;
    this.running = true;
    try {
      const zombieCutoff = new Date(Date.now() - 10 * 6e4).toISOString();
      await this.db.query(
        "UPDATE jobs SET status = 'queued', attempts = attempts + 1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE status = 'running' AND (updated_at < $2 OR locked_at < $2)",
        [now6(), zombieCutoff]
      );
      const claimed = [];
      for (let i = 0; i < batchLimit; i++) {
        const job = await this.claimNextJob();
        if (!job) break;
        claimed.push(job);
      }
      if (claimed.length === 0) {
        await this.db.query("DELETE FROM jobs WHERE status = 'done' AND updated_at < $1", [
          new Date(Date.now() - 7 * 24 * 36e5).toISOString()
        ]);
        return 0;
      }
      const semaphore = new Semaphore(this.concurrency);
      const results = await Promise.all(claimed.map((job) => semaphore.run(() => this.executeJob(job))));
      const done = results.filter(Boolean).length;
      await this.db.query("DELETE FROM jobs WHERE status = 'done' AND updated_at < $1", [
        new Date(Date.now() - 7 * 24 * 36e5).toISOString()
      ]);
      return done;
    } finally {
      this.running = false;
    }
  }
  startWorker(intervalMs = 1e4) {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.processDue().catch((e) => logger.error("[pg-jobs] worker tick failed", { error: e.message }));
    }, intervalMs);
    this.timer.unref?.();
    logger.info("[pg-jobs] worker started", { workerId: this.workerId, intervalMs, concurrency: this.concurrency });
  }
  stopWorker() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  async getStats() {
    const res = await this.db.query(
      "SELECT status, COUNT(*) AS n FROM jobs WHERE status IN ('queued','running','dead') GROUP BY status"
    );
    const map = new Map(res.rows.map((r) => [r.status, Number(r.n)]));
    const oldest = await this.db.query(
      "SELECT MIN(created_at) AS ts FROM jobs WHERE status = 'queued'"
    );
    const ts = oldest.rows[0]?.ts;
    return {
      pending: map.get("queued") ?? 0,
      running: map.get("running") ?? 0,
      dead: map.get("dead") ?? 0,
      oldestQueuedAgeMs: ts ? Math.max(0, Date.now() - new Date(ts).getTime()) : 0
    };
  }
  async listDeadJobs(limit = 50, orgId) {
    const safeLimit = Math.min(Math.max(1, limit), 200);
    const res = orgId ? await this.db.query(
      "SELECT * FROM jobs WHERE status = 'dead' AND org_id = $1 ORDER BY updated_at DESC LIMIT $2",
      [orgId, safeLimit]
    ) : await this.db.query(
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
      updatedAt: String(r.updated_at)
    }));
  }
  async replayDeadJob(id, orgId) {
    const ts = now6();
    const res = orgId ? await this.db.query(
      "UPDATE jobs SET status = 'queued', attempts = 0, run_at = $1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND status = 'dead' AND org_id = $3",
      [ts, id, orgId]
    ) : await this.db.query(
      "UPDATE jobs SET status = 'queued', attempts = 0, run_at = $1, locked_by = NULL, locked_at = NULL, updated_at = $1 WHERE id = $2 AND status = 'dead'",
      [ts, id]
    );
    return (res.rowCount ?? 0) > 0;
  }
};

// server/infrastructure/webhooks/WebhookDispatcher.ts
import crypto14 from "crypto";
init_observability();
init_telemetry();

// server/infrastructure/security/ssrfGuard.ts
init_config();
import dns from "dns/promises";
import net from "net";
var BLOCKED_HOSTNAMES = /* @__PURE__ */ new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata",
  "instance-data"
]);
function ipv4ToInt(ip) {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {
    return null;
  }
  return (parts[0] << 24 >>> 0) + (parts[1] << 16 >>> 0) + (parts[2] << 8 >>> 0) + parts[3] >>> 0;
}
function isPrivateOrReservedIp(ip) {
  const clean = ip.replace(/^\[|\]$/g, "").toLowerCase();
  if (clean.startsWith("::ffff:")) {
    const mapped = clean.slice("::ffff:".length);
    if (net.isIPv4(mapped)) {
      return isPrivateOrReservedIp(mapped);
    }
  }
  if (net.isIPv4(clean)) {
    const n = ipv4ToInt(clean);
    if (n === null) return true;
    const first = n >>> 24 & 255;
    const second = n >>> 16 & 255;
    if (first === 0 || first === 10 || first === 127) return true;
    if (first === 100 && second >= 64 && second <= 127) return true;
    if (first === 169 && second === 254) return true;
    if (first === 172 && second >= 16 && second <= 31) return true;
    if (first === 192 && second === 168) return true;
    if (first >= 224) return true;
    return false;
  }
  if (net.isIPv6(clean)) {
    if (clean === "::" || clean === "::1") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true;
    if (/^fe[89ab]/.test(clean)) return true;
    if (clean.startsWith("ff")) return true;
    return false;
  }
  return true;
}
async function assertSafeWebhookUrl(rawUrl, options2) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new ValidationException("Invalid webhook URL format", { url: "Must be a valid URL" });
  }
  const isProd = NODE_ENV === "production";
  const allowedProtocols = isProd ? ["https:"] : ["https:", "http:"];
  if (!allowedProtocols.includes(parsed.protocol)) {
    throw new ValidationException("Invalid webhook URL protocol", {
      url: isProd ? "Only HTTPS webhook URLs are allowed in production" : "Only HTTP/HTTPS webhook URLs are allowed"
    });
  }
  if (parsed.username || parsed.password) {
    throw new ValidationException("Invalid webhook URL", { url: "Credentials in webhook URLs are not allowed" });
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const allowTestLoopback = (options2?.allowLocalhostInTest ?? true) && NODE_ENV === "test";
  const isTestLoopback = allowTestLoopback && (hostname === "localhost" || hostname === "127.0.0.1");
  if (!isTestLoopback) {
    if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
      throw new ValidationException("Webhook URL target is not allowed", {
        url: "Internal or reserved hostnames are blocked for security"
      });
    }
    if (net.isIP(hostname)) {
      if (isPrivateOrReservedIp(hostname)) {
        throw new ValidationException("Webhook URL target is not allowed", {
          url: "Private, loopback, and link-local IP addresses are blocked"
        });
      }
      return parsed;
    }
    try {
      const addresses = await dns.lookup(hostname, { all: true });
      if (!addresses.length) {
        throw new ValidationException("Webhook host could not be resolved", { url: "Unresolvable hostname" });
      }
      for (const addr of addresses) {
        if (isPrivateOrReservedIp(addr.address)) {
          throw new ValidationException("Webhook URL target is not allowed", {
            url: "Webhook hostname resolves to a private or reserved IP address"
          });
        }
      }
    } catch (err) {
      if (err instanceof ValidationException) throw err;
      if (NODE_ENV !== "test") {
        throw new ValidationException("Webhook host could not be resolved", { url: "DNS lookup failed" });
      }
    }
  }
  return parsed;
}

// server/infrastructure/webhooks/WebhookDispatcher.ts
init_config();
function signWebhookPayload(payload, secret, timestamp = Math.floor(Date.now() / 1e3)) {
  const payloadString = JSON.stringify(payload);
  const signature = crypto14.createHmac("sha256", secret).update(`${timestamp}.${payloadString}`).digest("hex");
  return {
    timestamp,
    signature,
    header: `t=${timestamp},v1=${signature}`
  };
}
var WebhookDispatcher = class {
  constructor(webhookRepository2, jobQueue2) {
    this.webhookRepository = webhookRepository2;
    this.jobQueue = jobQueue2;
  }
  async deliver(job) {
    await assertSafeWebhookUrl(job.url);
    let signingSecret = job.secret;
    if (!signingSecret) {
      const endpoint = await this.webhookRepository.findEndpointById(job.endpointId, job.orgId);
      if (!endpoint) {
        const missingErr = new Error("Webhook endpoint no longer exists");
        missingErr.nonRetryable = true;
        throw missingErr;
      }
      signingSecret = endpoint.secret;
    }
    const { timestamp, header: sigHeader } = signWebhookPayload(job.payload, signingSecret);
    const bodyString = JSON.stringify(job.payload);
    const headers = {
      "Content-Type": "application/json",
      "User-Agent": "CleanArchitecture-Webhooks/1.0",
      "X-Webhook-Event": job.eventType,
      "X-Webhook-Delivery": job.deliveryId,
      "X-Webhook-Timestamp": String(timestamp),
      "X-Webhook-Signature": sigHeader
    };
    const circuit = getOrCreateCircuitBreaker(`webhook:${job.endpointId}`, {
      failureThreshold: 5,
      resetTimeoutMs: 6e4,
      isFailure: (err) => !err?.nonRetryable
    });
    const start = Date.now();
    await startSpan(
      "http.webhook.deliver",
      async (span) => {
        span.setAttribute("webhook.endpoint_id", job.endpointId);
        span.setAttribute("webhook.event_type", job.eventType);
        try {
          await circuit.execute(async () => {
            const res = await fetch(job.url, {
              method: "POST",
              headers,
              body: bodyString,
              redirect: "error",
              signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)
            });
            const durationMs = Date.now() - start;
            const text = await res.text().catch(() => "");
            span.setAttribute("http.status_code", res.status);
            if (res.ok) {
              await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
                status: "success",
                responseStatus: res.status,
                responseBody: text.slice(0, 2048),
                durationMs,
                deliveredAt: /* @__PURE__ */ new Date()
              });
              logger.info("[webhook] delivered successfully", {
                deliveryId: job.deliveryId,
                endpointId: job.endpointId,
                status: res.status,
                durationMs
              });
            } else {
              const errorMsg = `HTTP ${res.status} ${res.statusText || "Error"}`;
              await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
                status: "failed",
                responseStatus: res.status,
                responseBody: text.slice(0, 2048),
                durationMs,
                error: errorMsg
              });
              logger.warn("[webhook] delivery responded with non-2xx", {
                deliveryId: job.deliveryId,
                status: res.status,
                durationMs
              });
              const err = new Error(errorMsg);
              const retryAfterRaw = res.headers?.get?.("retry-after");
              if (retryAfterRaw) {
                const sec = parseInt(retryAfterRaw, 10);
                if (Number.isFinite(sec) && sec > 0) err.retryAfterSec = sec;
              }
              if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
                err.nonRetryable = true;
              }
              throw err;
            }
          });
        } catch (err) {
          const durationMs = Date.now() - start;
          await this.webhookRepository.updateDelivery(job.deliveryId, job.orgId, {
            status: "failed",
            durationMs,
            error: err.message ?? "Network error"
          });
          logger.error("[webhook] delivery network/timeout error", {
            deliveryId: job.deliveryId,
            error: err.message,
            durationMs
          });
          throw err;
        }
      },
      { "peer.service": "customer-webhook" }
    );
  }
  async testPing(endpoint) {
    const pingPayload = {
      event: "ping",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      endpointId: endpoint.id,
      orgId: endpoint.orgId,
      message: "Test ping from Clean Architecture webhook system"
    };
    const delivery = WebhookDelivery.create(
      endpoint.id,
      endpoint.orgId,
      "ping",
      pingPayload
    );
    const { timestamp, signature, header: sigHeader } = signWebhookPayload(
      pingPayload,
      endpoint.secret
    );
    delivery.requestHeaders = {
      "Content-Type": "application/json",
      "User-Agent": "CleanArchitecture-Webhooks/1.0",
      "X-Webhook-Event": "ping",
      "X-Webhook-Delivery": delivery.id,
      "X-Webhook-Timestamp": String(timestamp),
      "X-Webhook-Signature": sigHeader
    };
    await this.webhookRepository.saveDelivery(delivery);
    await assertSafeWebhookUrl(endpoint.url);
    const start = Date.now();
    try {
      const res = await fetch(endpoint.url, {
        method: "POST",
        headers: delivery.requestHeaders,
        body: JSON.stringify(pingPayload),
        redirect: "error",
        signal: AbortSignal.timeout(1e4)
      });
      const durationMs = Date.now() - start;
      const text = await res.text().catch(() => "");
      if (res.ok) {
        await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
          status: "success",
          responseStatus: res.status,
          responseBody: text.slice(0, 2048),
          durationMs,
          deliveredAt: /* @__PURE__ */ new Date()
        });
        return {
          success: true,
          statusCode: res.status,
          durationMs,
          error: null,
          signature,
          deliveryId: delivery.id
        };
      } else {
        const errorMsg = `HTTP ${res.status} ${res.statusText || "Error"}`;
        await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
          status: "failed",
          responseStatus: res.status,
          responseBody: text.slice(0, 2048),
          durationMs,
          error: errorMsg
        });
        return {
          success: false,
          statusCode: res.status,
          durationMs,
          error: errorMsg,
          signature,
          deliveryId: delivery.id
        };
      }
    } catch (err) {
      const durationMs = Date.now() - start;
      const errorMsg = err.message || "Connection failed";
      await this.webhookRepository.updateDelivery(delivery.id, endpoint.orgId, {
        status: "failed",
        durationMs,
        error: errorMsg
      });
      return {
        success: false,
        statusCode: null,
        durationMs,
        error: errorMsg,
        signature,
        deliveryId: delivery.id
      };
    }
  }
  async handleOutboxEvent(event) {
    const orgId = event.payload.orgId || (event.aggregateType === "org" || event.aggregateType === "workspace" ? event.aggregateId : null);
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
      } catch (err) {
        const msg = String(err?.message || "").toLowerCase();
        if (err?.code === "23505" || err?.code === "SQLITE_CONSTRAINT_UNIQUE" || msg.includes("unique constraint")) {
          logger.debug("[webhook] skipping duplicate outbox event delivery", {
            endpointId: ep.id,
            eventId: event.id
          });
          continue;
        }
        throw err;
      }
      await this.jobQueue.enqueue(
        "webhook.deliver",
        {
          deliveryId: delivery.id,
          endpointId: ep.id,
          orgId,
          eventType: event.eventType,
          payload: event.payload,
          url: ep.url
        },
        { maxAttempts: 10, orgId, deadlineMs: 24 * 60 * 6e4 }
      );
    }
  }
  registerWithSystem(outboxRelay2) {
    this.jobQueue.register("webhook.deliver", async (payload) => {
      await this.deliver(payload);
    });
    const handler2 = async (event) => {
      await this.handleOutboxEvent(event);
    };
    outboxRelay2.subscribe("user.*", handler2);
    outboxRelay2.subscribe("org.*", handler2);
    outboxRelay2.subscribe("workspace.*", handler2);
    outboxRelay2.subscribe("billing.*", handler2);
    outboxRelay2.subscribe("api_key.*", handler2);
  }
};

// server/infrastructure/modules/systemModule.ts
function createSystemModule(options2) {
  const isPostgres = options2?.isPostgres ?? Boolean(DATABASE_URL);
  const outboxRepository2 = isPostgres ? new PgOutboxRepository() : new SqliteOutboxRepository();
  const complianceRepository2 = isPostgres ? new PgComplianceRepository() : new SqliteComplianceRepository();
  const idempotencyStore2 = isPostgres ? new PgIdempotencyStore() : new SqliteIdempotencyStore();
  const unitOfWork2 = isPostgres ? new PgUnitOfWork() : new SqliteUnitOfWork();
  const cache2 = createCache();
  const outboxRelay2 = new OutboxRelay(outboxRepository2);
  const mailer2 = createMailer();
  const storage2 = createStorage();
  const jobQueue2 = isPostgres ? new PgJobQueue(mailer2) : new JobQueue(mailer2);
  const whRepo = options2?.webhookRepository ?? webhookRepository;
  const webhookDispatcher2 = new WebhookDispatcher(whRepo, jobQueue2);
  webhookDispatcher2.registerWithSystem(outboxRelay2);
  return {
    outboxRepository: outboxRepository2,
    complianceRepository: complianceRepository2,
    idempotencyStore: idempotencyStore2,
    unitOfWork: unitOfWork2,
    cache: cache2,
    outboxRelay: outboxRelay2,
    mailer: mailer2,
    storage: storage2,
    jobQueue: jobQueue2,
    webhookDispatcher: webhookDispatcher2
  };
}
var defaultSystemModule = createSystemModule();
ProfileService.setDefaultComplianceRepository(defaultSystemModule.complianceRepository);
var outboxRepository = defaultSystemModule.outboxRepository;
var complianceRepository = defaultSystemModule.complianceRepository;
var idempotencyStore = defaultSystemModule.idempotencyStore;
var unitOfWork = defaultSystemModule.unitOfWork;
var cache = defaultSystemModule.cache;
var outboxRelay = defaultSystemModule.outboxRelay;
var mailer = defaultSystemModule.mailer;
var storage = defaultSystemModule.storage;
var jobQueue = defaultSystemModule.jobQueue;
var webhookDispatcher = defaultSystemModule.webhookDispatcher;

// server/infrastructure/repositories/SharedUserRepository.ts
var isPostgresActive2 = Boolean(DATABASE_URL);
var sharedAuthService = new AuthService(
  userRepository,
  orgRepository,
  billingRepository,
  tokenStore,
  void 0,
  membershipRepository,
  twoFactorRepository,
  totpService
);
var sharedProfileService = new ProfileService(
  userRepository,
  tokenStore,
  jobQueue,
  complianceRepository
);

// server/app.ts
init_pg();
init_config();

// server/config/swagger.ts
import swaggerJsdoc from "swagger-jsdoc";
var options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Enterprise API",
      version: "1.0.0"
    },
    servers: [
      {
        url: "/api/v1",
        description: "V1 API (Standardized)"
      },
      {
        url: "/api",
        description: "Legacy API (Deprecated)"
      }
    ],
    components: {
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            isActive: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" }
          }
        },
        CreateUserInput: {
          type: "object",
          required: ["name", "email"],
          properties: {
            name: { type: "string", minLength: 3 },
            email: { type: "string", format: "email" }
          }
        },
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password", "confirmPassword"],
          properties: {
            name: { type: "string", minLength: 3 },
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
            confirmPassword: { type: "string" }
          }
        },
        LoginInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 1 }
          }
        },
        PaginatedMeta: {
          type: "object",
          properties: {
            nextCursor: { type: "string", nullable: true },
            hasMore: { type: "boolean" },
            limit: { type: "integer" }
          }
        }
      }
    }
  },
  apis: ["./server/api/routes/*.ts", "./server/api/controllers/*.ts"]
};
var swaggerSpec = swaggerJsdoc(options);

// server/app.ts
init_redis();
import swaggerUi from "swagger-ui-express";
import { RedisStore as RedisStore4 } from "rate-limit-redis";

// server/api/routes/userRoutes.ts
import { Router } from "express";

// server/api/controllers/UserController.ts
import { z as z2 } from "zod";

// server/api/dtos/UserDTO.ts
import { z } from "zod";
var CreateUserSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email format")
});

// server/api/controllers/UserController.ts
init_config();

// server/lib/pagination.ts
function parsePaginationParams(query, defaultLimit = 50, maxLimit = 100) {
  let limit = defaultLimit;
  if (query.limit !== void 0) {
    const parsed = parseInt(String(query.limit), 10);
    if (!isNaN(parsed) && parsed > 0) {
      limit = Math.min(parsed, maxLimit);
    }
  }
  const cursor = typeof query.cursor === "string" && query.cursor.trim() ? query.cursor.trim() : void 0;
  return { cursor, limit };
}
function encodeCursor(payload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}
function decodeCursor(cursor) {
  if (!cursor) return null;
  try {
    const raw = Buffer.from(cursor, "base64url").toString("utf-8");
    return JSON.parse(raw);
  } catch {
    return { id: cursor };
  }
}
function paginateWithCursor(items, limit, getCursorPayload) {
  const hasMore = items.length > limit;
  const data = hasMore ? items.slice(0, limit) : items;
  const lastItem = data[data.length - 1];
  const nextCursor = hasMore && lastItem ? encodeCursor(getCursorPayload(lastItem)) : null;
  return {
    data,
    pagination: {
      nextCursor,
      hasMore,
      limit
    },
    nextCursor,
    hasMore,
    limit
  };
}

// server/api/controllers/UserController.ts
var UuidParamSchema = z2.object({
  id: z2.string().uuid("Invalid user ID format")
});
var UserController = class {
  // `jobQueue` delivers invite emails off the request path (see createUser).
  constructor(userService2, jobQueue2) {
    this.userService = userService2;
    this.jobQueue = jobQueue2;
    // INVITE FLOW (tenant-scoped): validates input -> provisions an
    // login-disabled account in the CALLER's org (`req.tenant`, never client
    // input) -> enqueues the invite email with a single-use link -> 201.
    // Returns no secret: the plaintext invite token travels only via email.
    this.createUser = async (req, res, next) => {
      try {
        const tenantReq = req;
        if (!tenantReq.tenant) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const parseResult = CreateUserSchema.safeParse(req.body);
        if (!parseResult.success) {
          throw new ValidationException("Invalid input data", parseResult.error.format());
        }
        const dto = parseResult.data;
        const { user, inviteToken, isExistingUser } = await this.userService.createUser(dto.name, dto.email, tenantReq.tenant.orgId);
        if (isExistingUser) {
          this.jobQueue.enqueue(
            "email.send",
            {
              to: user.email,
              subject: `You've been added to ${tenantReq.account?.name ? `${tenantReq.account.name}'s workspace` : "a new workspace"}`,
              text: `Hi ${user.name}, you have been added to a new workspace. You can switch to it anytime from your workspace menu: ${APP_URL}`,
              kind: "invite"
            }
          ).catch(() => void 0);
        } else {
          this.jobQueue.enqueue(
            "email.send",
            {
              to: user.email,
              subject: `You've been invited to join ${tenantReq.account?.name ?? "a workspace"}`,
              text: `Hi ${user.name}, you've been invited. Set your password (valid 7 days): ${APP_URL}/invite?token=${inviteToken}`,
              kind: "invite"
            }
          ).catch(() => void 0);
        }
        audit("user.invited", tenantReq.account?.id ?? "unknown", {
          targetUserId: user.id,
          orgId: tenantReq.tenant.orgId,
          isExistingUser
        });
        const response = {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
          isActive: user.isActive,
          role: user.role
        };
        res.status(201).json(response);
      } catch (error) {
        next(error);
      }
    };
    this.getAllUsers = async (req, res, next) => {
      try {
        const tenantReq = req;
        if (!tenantReq.tenant) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const users = await this.userService.getAllUsers(tenantReq.tenant.orgId);
        const response = users.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
          isActive: user.isActive,
          role: user.role
        }));
        const { cursor, limit } = parsePaginationParams(req.query, 50, 100);
        let filteredUsers = response;
        if (cursor) {
          const decoded = decodeCursor(cursor);
          if (decoded?.id) {
            const cursorIndex = filteredUsers.findIndex((u) => u.id === decoded.id);
            if (cursorIndex >= 0) {
              filteredUsers = filteredUsers.slice(cursorIndex + 1);
            }
          }
        }
        const paginated = paginateWithCursor(filteredUsers, limit, (u) => ({ id: u.id }));
        res.setHeader("X-Next-Cursor", paginated.nextCursor || "");
        res.setHeader("X-Has-More", String(paginated.hasMore));
        const isLegacyUnpaginated = !req.baseUrl.includes("/v1") && !req.originalUrl.includes("/v1") && req.query.cursor === void 0 && req.query.limit === void 0;
        if (isLegacyUnpaginated) {
          res.status(200).json(response);
        } else {
          res.status(200).json(paginated);
        }
      } catch (error) {
        next(error);
      }
    };
    this.toggleStatus = async (req, res, next) => {
      try {
        const tenantReq = req;
        if (!tenantReq.tenant) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const parseResult = UuidParamSchema.safeParse(req.params);
        if (!parseResult.success) {
          throw new ValidationException("Invalid user ID", parseResult.error.format());
        }
        const { id } = parseResult.data;
        const user = await this.userService.toggleUserStatus(
          id,
          tenantReq.tenant.orgId,
          tenantReq.account?.id ?? tenantReq.user?.userId
        );
        const response = {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
          isActive: user.isActive,
          role: user.role
        };
        res.status(200).json(response);
      } catch (error) {
        next(error);
      }
    };
    this.deleteUser = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.tenant) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const parseResult = UuidParamSchema.safeParse(req.params);
        if (!parseResult.success) {
          throw new ValidationException("Invalid user ID", parseResult.error.format());
        }
        const { id } = parseResult.data;
        await this.userService.deleteUser(
          id,
          authReq.tenant.orgId,
          authReq.account?.id ?? authReq.user?.userId
        );
        audit("user.deleted", authReq.user?.userId ?? "unknown", { targetUserId: id });
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    };
  }
};

// server/domain/interfaces/IUnitOfWork.ts
var noopUnitOfWork = {
  async run(work) {
    return work();
  }
};

// server/domain/services/UserService.ts
import crypto15 from "crypto";
var UserService = class {
  constructor(userRepository2, tokenStore2, membershipRepository4, uow = noopUnitOfWork, outbox) {
    this.userRepository = userRepository2;
    this.tokenStore = tokenStore2;
    this.membershipRepository = membershipRepository4;
    this.uow = uow;
    this.outbox = outbox;
  }
  async createUser(name, email, orgId) {
    return this.uow.run(async () => {
      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser) {
        if (this.membershipRepository) {
          const existingMem = await this.membershipRepository.findByUserAndOrg(existingUser.id, orgId);
          if (existingMem) {
            throw new BusinessException("User is already a member of this workspace");
          }
          const membership = Membership.create(existingUser.id, orgId, "user");
          await this.membershipRepository.save(membership);
          if (this.outbox) {
            await this.outbox.save(
              OutboxEvent.create("user", existingUser.id, "user.invited", {
                orgId,
                userId: existingUser.id,
                isExistingUser: true
              })
            );
          }
          return { user: existingUser, inviteToken: "", isExistingUser: true };
        }
        throw new BusinessException("User with this email already exists");
      }
      const user = await User.create(name, email, `unusable-${crypto15.randomBytes(24).toString("hex")}`, "user");
      user.orgId = orgId;
      await this.userRepository.save(user);
      if (this.membershipRepository) {
        await this.membershipRepository.save(Membership.create(user.id, orgId, "user"));
      }
      const inviteToken = crypto15.randomBytes(32).toString("base64url");
      await this.tokenStore.createAuthToken({
        userId: user.id,
        type: "invite",
        tokenHash: crypto15.createHash("sha256").update(inviteToken).digest("hex"),
        expiresAt: new Date(Date.now() + 7 * 864e5),
        meta: { orgId, email }
      });
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("user", user.id, "user.created", {
            orgId,
            userId: user.id,
            name: user.name
          })
        );
      }
      return { user, inviteToken, isExistingUser: false };
    });
  }
  // ID-ORACLE GUARD (tenancy): mutations by :id MUST prove the target lives
  // in the caller's org. Missing OR foreign both answer 404.
  async toggleUserStatus(id, orgId, actorId) {
    return this.uow.run(async () => {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new NotFoundException("User not found");
      }
      if (this.membershipRepository) {
        const mem = await this.membershipRepository.findByUserAndOrg(id, orgId);
        if (!mem) throw new NotFoundException("User not found");
        if (actorId && actorId === id) {
          throw new BusinessException("Cannot deactivate your own account");
        }
        if (mem.role === "admin" && user.isActive) {
          const adminCount = await this.membershipRepository.countAdminsByOrg(orgId);
          if (adminCount <= 1) {
            throw new BusinessException("Cannot deactivate the sole admin of the workspace");
          }
        }
        const userMemberships = await this.membershipRepository.findAllByUser(id);
        if (userMemberships.length > 1) {
          throw new BusinessException(
            "Cannot globally deactivate a member who belongs to multiple workspaces. Remove them from this workspace instead."
          );
        }
      } else {
        if (user.orgId !== orgId) throw new NotFoundException("User not found");
        if (actorId && actorId === id) throw new BusinessException("Cannot deactivate your own account");
        if (user.role === "admin" && user.isActive) {
          const orgUsers = await this.userRepository.findAllByOrg(orgId);
          const activeAdmins = orgUsers.filter((u) => u.role === "admin" && u.isActive && u.id !== id);
          if (activeAdmins.length === 0) {
            throw new BusinessException("Cannot deactivate the sole admin of the workspace");
          }
        }
      }
      user.toggleActiveStatus();
      await this.userRepository.save(user);
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("user", user.id, "user.status.updated", {
            orgId,
            userId: user.id,
            isActive: user.isActive
          })
        );
      }
      return user;
    });
  }
  async deleteUser(id, orgId, actorId) {
    return this.uow.run(async () => {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new NotFoundException("User not found");
      }
      if (this.membershipRepository) {
        const mem = await this.membershipRepository.findByUserAndOrg(id, orgId);
        if (!mem) throw new NotFoundException("User not found");
        if (actorId && actorId === id) {
          throw new BusinessException("Cannot delete your own account via user management");
        }
        if (mem.role === "admin") {
          const adminCount = await this.membershipRepository.countAdminsByOrg(orgId);
          if (adminCount <= 1) {
            throw new BusinessException("Cannot delete the sole admin of the workspace");
          }
        }
        await this.membershipRepository.delete(id, orgId);
        const remaining = await this.membershipRepository.findAllByUser(id);
        if (remaining.length === 0) {
          await this.userRepository.delete(id);
        }
      } else {
        if (user.orgId !== orgId) throw new NotFoundException("User not found");
        if (actorId && actorId === id) {
          throw new BusinessException("Cannot delete your own account via user management");
        }
        if (user.role === "admin") {
          const orgUsers = await this.userRepository.findAllByOrg(orgId);
          const otherAdmins = orgUsers.filter((u) => u.role === "admin" && u.isActive && u.id !== id);
          if (otherAdmins.length === 0) {
            throw new BusinessException("Cannot delete the sole admin of the workspace");
          }
        }
        await this.userRepository.delete(id);
      }
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("user", id, "user.deleted", { orgId, userId: id })
        );
      }
    });
  }
  /** Tenant-scoped listing — admins see users in their OWN org through memberships. */
  async getAllUsers(orgId) {
    if (this.membershipRepository) {
      const memberships = await this.membershipRepository.findAllByOrg(orgId);
      const users = [];
      for (const m of memberships) {
        const u = await this.userRepository.findById(m.userId);
        if (u) {
          u.role = m.role === "admin" ? "admin" : "user";
          users.push(u);
        }
      }
      return users;
    }
    return this.userRepository.findAllByOrg(orgId);
  }
};

// server/api/middleware/resolveTenant.ts
async function resolveTenant(req, res, next) {
  const r = req;
  if (!r.account) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  const requestedOrgId = req.headers["x-organization-id"] || req.cookies?.active_org_id;
  if (requestedOrgId && requestedOrgId !== r.account.orgId) {
    try {
      const membership = await membershipRepository.findByUserAndOrg(r.account.id, requestedOrgId);
      if (!membership) {
        res.status(403).json({ message: "You are not a member of this workspace" });
        return;
      }
      r.tenant = { orgId: requestedOrgId };
      r.account.role = membership.role;
      next();
      return;
    } catch (err) {
      next(err);
      return;
    }
  }
  if (r.user && r.user.orgId !== r.account.orgId && !requestedOrgId) {
    res.status(401).json({ message: "Session tenant changed \u2014 please refresh" });
    return;
  }
  r.tenant = { orgId: r.account.orgId };
  next();
}

// server/api/middleware/requirePlan.ts
function createRequirePlan(subscriptionRepository2, membershipRepository4) {
  return function requirePlan2(...args) {
    let allowed = [];
    let enforceSeats = false;
    for (const arg of args) {
      if (typeof arg === "string") {
        allowed.push(arg);
      } else if (typeof arg === "object" && arg !== null) {
        if (arg.plans) allowed.push(...arg.plans);
        if (arg.enforceSeats) enforceSeats = true;
      }
    }
    return async function planGate(req, res, next) {
      try {
        const r = req;
        if (!r.tenant) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const sub = await subscriptionRepository2.findByOrgId(r.tenant.orgId);
        if (!sub || !sub.hasAccess() || allowed.length > 0 && !allowed.includes(sub.plan)) {
          res.status(403).json({
            message: "This feature requires an active plan",
            code: "upgrade_required",
            plan: sub?.plan ?? "none"
          });
          return;
        }
        if (enforceSeats && membershipRepository4) {
          const currentMembers = await membershipRepository4.countByOrg(r.tenant.orgId);
          const maxSeats = sub.seats ?? 5;
          if (currentMembers >= maxSeats) {
            res.status(403).json({
              message: `Seat limit reached (${currentMembers}/${maxSeats} seats used). Please upgrade your plan or add seats.`,
              code: "upgrade_required",
              reason: "seat_limit_exceeded",
              seats: maxSeats,
              currentSeats: currentMembers,
              plan: sub.plan
            });
            return;
          }
        }
        next();
      } catch (error) {
        next(error);
      }
    };
  };
}

// server/api/routes/userRoutes.ts
var router = Router();
var requirePlan = createRequirePlan(subscriptionRepository, membershipRepository);
var userService = new UserService(userRepository, tokenStore, membershipRepository, unitOfWork, outboxRepository);
var requireActiveUser = createRequireActiveUser(userRepository);
var userController = new UserController(userService, jobQueue);
router.post("/", authenticate, requireActiveUser, resolveTenant, authorizeAdmin, requirePlan({ enforceSeats: true }), userController.createUser);
router.get("/", authenticate, requireActiveUser, resolveTenant, authorizeAdmin, userController.getAllUsers);
router.patch("/:id/status", authenticate, requireActiveUser, resolveTenant, authorizeAdmin, userController.toggleStatus);
router.delete("/:id", authenticate, requireActiveUser, resolveTenant, authorizeAdmin, userController.deleteUser);

// server/api/routes/authRoutes.ts
import { Router as Router2 } from "express";
import rateLimit2 from "express-rate-limit";
import { RedisStore as RedisStore2 } from "rate-limit-redis";

// server/api/controllers/AuthController.ts
import crypto16 from "crypto";

// server/api/dtos/AuthDTO.ts
import { z as z3 } from "zod";
var passwordSchema = z3.string().min(8, "Password must be at least 8 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter").regex(/[a-z]/, "Password must contain at least one lowercase letter").regex(/[0-9]/, "Password must contain at least one number");
var RegisterSchema = z3.object({
  name: z3.string().min(3, "Name must be at least 3 characters").transform((val) => val.trim()),
  email: z3.string().email("Invalid email format").transform((val) => val.toLowerCase().trim()),
  password: passwordSchema,
  confirmPassword: z3.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});
var LoginSchema = z3.object({
  email: z3.string().email("Invalid email format").transform((val) => val.toLowerCase().trim()),
  password: z3.string().min(1, "Password is required")
});
var EmailRequestSchema = z3.object({
  email: z3.string().email("Invalid email format").transform((val) => val.toLowerCase().trim())
});
var ResetPasswordSchema = z3.object({
  token: z3.string().min(1, "Token is required"),
  newPassword: passwordSchema,
  confirmNewPassword: z3.string()
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords do not match",
  path: ["confirmNewPassword"]
});
var InviteAcceptSchema = z3.object({
  token: z3.string().min(1, "Token is required"),
  password: passwordSchema,
  confirmPassword: z3.string(),
  name: z3.string().min(3, "Name must be at least 3 characters").trim().optional()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

// server/api/controllers/AuthController.ts
init_config();
var ACCESS_COOKIE = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  maxAge: ACCESS_COOKIE_MAX_AGE_MS,
  path: "/"
};
var REFRESH_COOKIE = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  path: "/"
};
var CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/"
};
function toResponse(id, name, email, role, emailVerified, orgId) {
  return { id, name, email, role, emailVerified, orgId };
}
var AuthController = class {
  // `jobQueue` delivers verify/reset/invite emails asynchronously — HTTP
  // responses never wait on mail delivery (enqueue + return).
  constructor(authService2, jobQueue2, oauthService2) {
    this.authService = authService2;
    this.jobQueue = jobQueue2;
    this.oauthService = oauthService2;
    this.register = async (req, res, next) => {
      try {
        const parseResult = RegisterSchema.safeParse(req.body);
        if (!parseResult.success) {
          throw new ValidationException("Invalid input data", parseResult.error.format());
        }
        const { name, email, password } = parseResult.data;
        const result = await this.authService.register(name, email, password);
        this.setSession(res, result.tokens);
        this.enqueueEmail(
          result.user.email,
          "Verify your email",
          `Welcome ${result.user.name}! Verify your email: ${APP_URL}/api/auth/verify?token=${result.verifyToken}`,
          "verify"
        );
        audit("user.registered", result.user.id, { email: result.user.email, role: result.user.role, orgId: result.org.id });
        res.status(201).json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } catch (error) {
        next(error);
      }
    };
    this.login = async (req, res, next) => {
      try {
        const parseResult = LoginSchema.safeParse(req.body);
        if (!parseResult.success) {
          throw new ValidationException("Invalid input data", parseResult.error.format());
        }
        const { email, password } = parseResult.data;
        const result = await this.authService.login(email, password, req.ip);
        if (result.mfaRequired) {
          res.status(200).json({
            mfaRequired: true,
            mfaToken: result.mfaToken
          });
          return;
        }
        this.setSession(res, result.tokens);
        res.status(200).json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } catch (error) {
        next(error);
      }
    };
    /** Rotates the session pair. Reuse of an old refresh token => 400 + chain revoked. */
    this.refresh = async (req, res, next) => {
      try {
        const presented = req.cookies?.refresh;
        if (!presented) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const result = await this.authService.refreshSession(presented, req.ip);
        this.setSession(res, result.tokens);
        res.status(200).json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } catch (error) {
        next(error);
      }
    };
    this.logout = async (req, res, next) => {
      try {
        await this.authService.logout(req.cookies?.refresh);
        this.clearSession(res);
        res.json({ message: "Logged out successfully" });
      } catch (error) {
        next(error);
      }
    };
    this.me = async (req, res, next) => {
      try {
        const authReq = req;
        const fullUser = authReq.account ?? await this.authService.getUserById(authReq.user.userId);
        if (!fullUser) {
          res.status(404).json({ message: "User not found" });
          return;
        }
        res.json(toResponse(
          fullUser.id,
          fullUser.name,
          fullUser.email,
          fullUser.role,
          fullUser.isVerified,
          authReq.tenant?.orgId ?? fullUser.orgId
        ));
      } catch (error) {
        next(error);
      }
    };
    this.requestVerification = async (req, res, next) => {
      try {
        const parsed = EmailRequestSchema.safeParse(req.body);
        if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
        const token = await this.authService.requestEmailVerification(parsed.data.email);
        if (token) {
          this.enqueueEmail(
            parsed.data.email,
            "Verify your email",
            `Verify your email: ${APP_URL}/api/auth/verify?token=${token}`,
            "verify"
          );
        }
        res.json({ message: "If an unverified account exists for this email, a link was sent" });
      } catch (error) {
        next(error);
      }
    };
    this.verify = async (req, res, next) => {
      try {
        const token = typeof req.query.token === "string" ? req.query.token : "";
        if (!token) {
          res.status(400).json({ message: "Verification token is required" });
          return;
        }
        const user = await this.authService.verifyEmail(token);
        audit("user.verified", user.id, { email: user.email });
        res.redirect(`${APP_URL}/login?verified=1`);
      } catch (error) {
        next(error);
      }
    };
    this.requestPasswordReset = async (req, res, next) => {
      try {
        const parsed = EmailRequestSchema.safeParse(req.body);
        if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
        const token = await this.authService.requestPasswordReset(parsed.data.email);
        if (token) {
          this.enqueueEmail(
            parsed.data.email,
            "Reset your password",
            `Reset your password (valid 1 hour): ${APP_URL}/reset-password?token=${token}`,
            "reset"
          );
        }
        res.json({ message: "If an account exists for this email, a reset link was sent" });
      } catch (error) {
        next(error);
      }
    };
    this.resetPassword = async (req, res, next) => {
      try {
        const parsed = ResetPasswordSchema.safeParse(req.body);
        if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
        const user = await this.authService.resetPassword(parsed.data.token, parsed.data.newPassword);
        audit("user.password_reset", user.id, {});
        res.json({ message: "Password changed successfully. All other sessions were revoked." });
      } catch (error) {
        next(error);
      }
    };
    this.acceptInvite = async (req, res, next) => {
      try {
        const parsed = InviteAcceptSchema.safeParse(req.body);
        if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
        const result = await this.authService.acceptInvite(parsed.data.token, parsed.data.password, parsed.data.name);
        this.setSession(res, result.tokens);
        audit("user.invite_accepted", result.user.id, { email: result.user.email, orgId: result.org.id });
        res.status(200).json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } catch (error) {
        next(error);
      }
    };
    this.setup2Fa = async (req, res, next) => {
      try {
        const r = req;
        if (!r.account) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const data = await this.authService.setup2Fa(r.account.id);
        res.json(data);
      } catch (error) {
        next(error);
      }
    };
    this.enable2Fa = async (req, res, next) => {
      try {
        const r = req;
        if (!r.account) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const { code } = req.body || {};
        if (!code || typeof code !== "string") {
          throw new ValidationException("Validation failed", { code: "Verification code is required" });
        }
        await this.authService.enable2Fa(r.account.id, code);
        audit("user.2fa_enabled", r.account.id, {});
        res.json({ message: "Two-factor authentication enabled successfully" });
      } catch (error) {
        next(error);
      }
    };
    this.disable2Fa = async (req, res, next) => {
      try {
        const r = req;
        if (!r.account) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const { password, code } = req.body || {};
        if (!password || !code) {
          throw new ValidationException("Validation failed", { error: "Password and verification code are required" });
        }
        await this.authService.disable2Fa(r.account.id, password, code);
        audit("user.2fa_disabled", r.account.id, {});
        res.json({ message: "Two-factor authentication disabled successfully" });
      } catch (error) {
        next(error);
      }
    };
    this.verify2Fa = async (req, res, next) => {
      try {
        const bodyToken = typeof req.body?.mfaToken === "string" ? req.body.mfaToken : void 0;
        const cookieToken = typeof req.cookies?.mfa_token === "string" ? req.cookies.mfa_token : void 0;
        const mfaToken = bodyToken || cookieToken;
        const code = typeof req.body?.code === "string" ? req.body.code : void 0;
        if (!mfaToken || !code) {
          throw new ValidationException("Validation failed", { error: "mfaToken and code are required" });
        }
        const result = await this.authService.verify2Fa(mfaToken, code, req.ip);
        res.clearCookie("mfa_token", CLEAR_COOKIE_OPTIONS);
        this.setSession(res, result.tokens);
        audit("user.2fa_login", result.user.id, {});
        res.status(200).json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } catch (error) {
        next(error);
      }
    };
    this.getOAuthUrl = async (req, res, next) => {
      try {
        if (!this.oauthService) {
          res.status(501).json({ message: "OAuth service not configured" });
          return;
        }
        const provider = req.params.provider?.toLowerCase();
        if (provider !== "google" && provider !== "github") {
          res.status(400).json({ message: `Unsupported provider: ${req.params.provider}` });
          return;
        }
        if (!this.oauthService.hasRealCredentials(provider)) {
          const envKey = provider === "google" ? "GOOGLE_CLIENT_ID" : "GITHUB_CLIENT_ID";
          const msg = `${provider === "google" ? "Google" : "GitHub"} OAuth is not configured. Please set ${envKey} and ${envKey.replace("_ID", "_SECRET")} in your .env file.`;
          if (req.query.redirect === "true") {
            res.redirect(`/login?error=${encodeURIComponent(msg)}`);
            return;
          }
          res.status(400).json({ message: msg });
          return;
        }
        const state = globalThis.crypto.randomUUID();
        res.cookie("oauth_state", state, {
          httpOnly: true,
          secure: IS_PROD,
          sameSite: "lax",
          maxAge: 10 * 60 * 1e3,
          path: "/"
        });
        const url = this.oauthService.getAuthorizationUrl(provider, state);
        if (req.query.redirect === "true") {
          res.redirect(url);
        } else {
          res.json({ url });
        }
      } catch (err) {
        next(err);
      }
    };
    this.oauthCallback = async (req, res, next) => {
      try {
        if (!this.oauthService) {
          res.status(501).json({ message: "OAuth service not configured" });
          return;
        }
        const provider = (req.params.provider || req.query.provider || "").toLowerCase();
        const code = req.query.code || req.body?.code;
        const state = typeof (req.query.state ?? req.body?.state) === "string" ? String(req.query.state ?? req.body?.state) : void 0;
        const savedState = typeof req.cookies?.oauth_state === "string" ? req.cookies.oauth_state : void 0;
        const stateValid = Boolean(
          savedState && state && Buffer.byteLength(savedState) === Buffer.byteLength(state) && crypto16.timingSafeEqual(Buffer.from(savedState), Buffer.from(state))
        );
        if (!stateValid) {
          res.status(400).json({ message: "Invalid OAuth state" });
          return;
        }
        if (!code) {
          res.status(400).json({ message: "Missing OAuth authorization code" });
          return;
        }
        res.clearCookie("oauth_state", CLEAR_COOKIE_OPTIONS);
        const result = await this.oauthService.handleCallback(provider, code, req.ip);
        if (result.mfaRequired) {
          if (req.headers.accept?.includes("application/json")) {
            res.json({ mfaRequired: true, mfaToken: result.mfaToken });
          } else {
            res.cookie("mfa_token", result.mfaToken, {
              httpOnly: true,
              secure: IS_PROD,
              sameSite: "lax",
              maxAge: 5 * 60 * 1e3,
              path: "/"
            });
            res.redirect("/login?mfa=1");
          }
          return;
        }
        this.setSession(res, result.tokens);
        if (req.headers.accept?.includes("application/json") || req.method === "POST") {
          res.json(toResponse(
            result.user.id,
            result.user.name,
            result.user.email,
            result.user.role,
            result.user.isVerified,
            result.org.id
          ));
        } else {
          res.redirect("/");
        }
      } catch (err) {
        if (!req.headers.accept?.includes("application/json") && req.method === "GET") {
          res.redirect(`/login?error=${encodeURIComponent(err?.message || "OAuth authentication failed")}`);
          return;
        }
        next(err);
      }
    };
  }
  setSession(res, tokens) {
    res.cookie("access", tokens.access, ACCESS_COOKIE);
    res.cookie("refresh", tokens.refresh, REFRESH_COOKIE);
  }
  clearSession(res) {
    res.clearCookie("access", CLEAR_COOKIE_OPTIONS);
    res.clearCookie("refresh", CLEAR_COOKIE_OPTIONS);
    res.clearCookie("token", CLEAR_COOKIE_OPTIONS);
  }
  enqueueEmail(to, subject, text, kind) {
    this.jobQueue.enqueue("email.send", { to, subject, text, kind }).catch(() => void 0);
  }
};

// server/infrastructure/oauth/OAuthProviderClient.ts
init_config();
init_telemetry();
var googleOAuthCircuit = getOrCreateCircuitBreaker("oauth:google", { failureThreshold: 5, resetTimeoutMs: 3e4 });
var githubOAuthCircuit = getOrCreateCircuitBreaker("oauth:github", { failureThreshold: 5, resetTimeoutMs: 3e4 });
var DefaultOAuthProviderClient = class {
  constructor(googleClientId, googleClientSecret, githubClientId, githubClientSecret) {
    this.googleClientId = googleClientId;
    this.googleClientSecret = googleClientSecret;
    this.githubClientId = githubClientId;
    this.githubClientSecret = githubClientSecret;
  }
  async exchangeCode(provider, code, redirectUri) {
    const prov = provider.toLowerCase();
    if (IS_TEST && (code.startsWith("dev_mock_") || code.startsWith("mock_"))) {
      if (prov === "google") {
        return {
          provider: "google",
          providerSub: "google-test-user-001",
          email: "google.test@example.com",
          name: "Google Test User",
          emailVerified: true
        };
      }
      if (prov === "github") {
        return {
          provider: "github",
          providerSub: "github-test-user-002",
          email: "github.test@example.com",
          name: "GitHub Test User",
          emailVerified: true
        };
      }
    }
    if (prov === "google") {
      return this.exchangeGoogle(code, redirectUri);
    } else if (prov === "github") {
      return this.exchangeGitHub(code, redirectUri);
    }
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }
  async exchangeGoogle(code, redirectUri) {
    return startSpan(
      "http.oauth.google",
      () => googleOAuthCircuit.execute(async () => {
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS),
          body: new URLSearchParams({
            code,
            client_id: this.googleClientId,
            client_secret: this.googleClientSecret,
            redirect_uri: redirectUri,
            grant_type: "authorization_code"
          })
        });
        if (!tokenRes.ok) {
          const err = await tokenRes.text();
          throw new Error(`Google token exchange failed: ${err}`);
        }
        const tokenData = await tokenRes.json();
        if (!tokenData.access_token) {
          throw new Error("No access_token returned by Google");
        }
        const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
          signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)
        });
        if (!userRes.ok) {
          throw new Error("Failed to fetch Google userinfo");
        }
        const userData = await userRes.json();
        return {
          provider: "google",
          providerSub: userData.sub,
          email: userData.email,
          name: userData.name || (userData.email ? userData.email.split("@")[0] : "User") || "User",
          emailVerified: Boolean(userData.email_verified)
        };
      })
    );
  }
  async exchangeGitHub(code, redirectUri) {
    return startSpan(
      "http.oauth.github",
      () => githubOAuthCircuit.execute(async () => {
        const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS),
          body: JSON.stringify({
            client_id: this.githubClientId,
            client_secret: this.githubClientSecret,
            code,
            redirect_uri: redirectUri
          })
        });
        if (!tokenRes.ok) {
          const err = await tokenRes.text();
          throw new Error(`GitHub token exchange failed: ${err}`);
        }
        const tokenData = await tokenRes.json();
        if (!tokenData.access_token) {
          throw new Error("No access_token returned by GitHub");
        }
        const userRes = await fetch("https://api.github.com/user", {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            "User-Agent": "CleanArchitecture-SaaS",
            Accept: "application/vnd.github.v3+json"
          },
          signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)
        });
        if (!userRes.ok) {
          throw new Error("Failed to fetch GitHub user");
        }
        const userData = await userRes.json();
        let email;
        let emailVerified = false;
        const emailRes = await fetch("https://api.github.com/user/emails", {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            "User-Agent": "CleanArchitecture-SaaS",
            Accept: "application/vnd.github.v3+json"
          },
          signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)
        });
        if (emailRes.ok) {
          const emails = await emailRes.json();
          const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);
          if (primary) {
            email = primary.email;
            emailVerified = Boolean(primary.verified);
          }
        }
        if (!email || !emailVerified) {
          throw new Error("No verified email found on GitHub account");
        }
        return {
          provider: "github",
          providerSub: String(userData.id),
          email,
          name: userData.name || userData.login,
          emailVerified
        };
      })
    );
  }
};

// server/api/routes/authRoutes.ts
init_redis();

// server/domain/services/PasskeyService.ts
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from "@simplewebauthn/server";
var PasskeyService = class {
  constructor(passkeyRepository2, userRepository2, authService2, config) {
    this.passkeyRepository = passkeyRepository2;
    this.userRepository = userRepository2;
    this.authService = authService2;
    this.config = config;
  }
  async generateRegistrationOptions(user) {
    const existing = await this.passkeyRepository.findByUserId(user.id);
    const excludeCredentials = existing.map((c) => ({
      id: c.id,
      transports: c.transports
    }));
    const options2 = await generateRegistrationOptions({
      rpName: this.config.rpName,
      rpID: this.config.rpID,
      userName: user.email,
      userDisplayName: user.name || user.email,
      userID: new TextEncoder().encode(user.id),
      attestationType: "none",
      excludeCredentials,
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred"
      }
    });
    return options2;
  }
  async verifyRegistration(user, response, expectedChallenge, name) {
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response,
        expectedChallenge,
        expectedOrigin: this.config.rpOrigin,
        expectedRPID: this.config.rpID,
        requireUserVerification: false
      });
    } catch (err) {
      throw new BusinessException(err.message || "Passkey registration verification failed");
    }
    if (!verification.verified || !verification.registrationInfo) {
      throw new BusinessException("Passkey registration verification failed");
    }
    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    const publicKeyBase64 = Buffer.from(credential.publicKey).toString("base64url");
    const passkeyCredential = new PasskeyCredential(
      credential.id,
      user.id,
      publicKeyBase64,
      credential.counter,
      credentialDeviceType,
      credentialBackedUp,
      credential.transports || null,
      name?.trim() || "Passkey",
      /* @__PURE__ */ new Date(),
      /* @__PURE__ */ new Date()
    );
    await this.passkeyRepository.save(passkeyCredential);
    return passkeyCredential;
  }
  async generateAuthenticationOptions(email) {
    let allowCredentials = void 0;
    if (email) {
      const user = await this.userRepository.findByEmail(email.toLowerCase().trim());
      if (user) {
        const credentials = await this.passkeyRepository.findByUserId(user.id);
        if (credentials.length > 0) {
          allowCredentials = credentials.map((c) => ({
            id: c.id,
            transports: c.transports
          }));
        }
      }
    }
    const options2 = await generateAuthenticationOptions({
      rpID: this.config.rpID,
      allowCredentials,
      userVerification: "preferred"
    });
    return options2;
  }
  async verifyAuthentication(response, expectedChallenge, ip) {
    const credential = await this.passkeyRepository.findById(response.id);
    if (!credential) {
      throw new BusinessException("Passkey credential not recognized");
    }
    const user = await this.userRepository.findById(credential.userId);
    if (!user || !user.isActive) {
      throw new BusinessException("Account is inactive or disabled");
    }
    if (user.isLocked()) {
      const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 6e4);
      throw new BusinessException(`Account is locked. Try again in ${minutes} minutes`);
    }
    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge,
        expectedOrigin: this.config.rpOrigin,
        expectedRPID: this.config.rpID,
        credential: {
          id: credential.id,
          publicKey: new Uint8Array(Buffer.from(credential.publicKey, "base64url")),
          counter: credential.counter,
          transports: credential.transports || void 0
        },
        requireUserVerification: false
      });
    } catch (err) {
      throw new BusinessException(err.message || "Passkey authentication verification failed");
    }
    if (!verification.verified || !verification.authenticationInfo) {
      throw new BusinessException("Passkey authentication verification failed");
    }
    try {
      credential.recordUsage(
        verification.authenticationInfo.newCounter,
        verification.authenticationInfo.credentialBackedUp
      );
    } catch (err) {
      throw new BusinessException(err.message);
    }
    await this.passkeyRepository.updateCounter(
      credential.id,
      credential.counter,
      credential.lastUsedAt || /* @__PURE__ */ new Date()
    );
    const org = await this.authService.ensureOrg(user);
    const tokens = await this.authService.issueSession(user.id, user, ip);
    return { user, org, tokens };
  }
  async listCredentials(userId) {
    return this.passkeyRepository.findByUserId(userId);
  }
  async deleteCredential(id, userId) {
    const cred = await this.passkeyRepository.findById(id);
    if (!cred || cred.userId !== userId) {
      throw new NotFoundException("Passkey credential not found");
    }
    await this.passkeyRepository.delete(id, userId);
  }
};

// server/api/controllers/PasskeyController.ts
init_config();
import crypto17 from "crypto";
var ACCESS_COOKIE2 = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  maxAge: ACCESS_COOKIE_MAX_AGE_MS,
  path: "/"
};
var REFRESH_COOKIE2 = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  path: "/"
};
var CHALLENGE_TTL_MS = 5 * 60 * 1e3;
var CHALLENGE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  maxAge: CHALLENGE_TTL_MS,
  path: "/"
};
var CLEAR_COOKIE_OPTIONS2 = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/"
};
var challengeStore = /* @__PURE__ */ new Map();
function storeChallenge(challenge, userId) {
  const now9 = Date.now();
  if (challengeStore.size > 1e3) {
    for (const [k, v] of challengeStore) {
      if (v.expiresAt <= now9) challengeStore.delete(k);
    }
  }
  const handle = crypto17.randomBytes(24).toString("base64url");
  challengeStore.set(handle, {
    challenge,
    userId,
    expiresAt: now9 + CHALLENGE_TTL_MS
  });
  return handle;
}
function consumeChallenge(handle, expectedUserId) {
  const entry = challengeStore.get(handle);
  if (!entry) return null;
  challengeStore.delete(handle);
  if (entry.expiresAt <= Date.now()) return null;
  if (expectedUserId && entry.userId !== expectedUserId) return null;
  return entry.challenge;
}
var PasskeyController = class {
  constructor(passkeyService2) {
    this.passkeyService = passkeyService2;
    this.getRegistrationOptions = async (req, res, next) => {
      try {
        const user = req.account;
        if (!user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const options2 = await this.passkeyService.generateRegistrationOptions(user);
        const handle = storeChallenge(options2.challenge, user.id);
        res.cookie("passkey_reg_challenge", handle, CHALLENGE_COOKIE_OPTIONS);
        res.json(options2);
      } catch (err) {
        next(err);
      }
    };
    this.verifyRegistration = async (req, res, next) => {
      try {
        const user = req.account;
        if (!user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const handle = req.cookies?.passkey_reg_challenge;
        if (!handle || typeof handle !== "string") {
          res.status(400).json({ message: "Missing or expired passkey registration challenge" });
          return;
        }
        const { response, name } = req.body || {};
        if (!response) {
          res.status(400).json({ message: "Missing passkey registration response" });
          return;
        }
        res.clearCookie("passkey_reg_challenge", CLEAR_COOKIE_OPTIONS2);
        const expectedChallenge = consumeChallenge(handle, user.id);
        if (!expectedChallenge) {
          res.status(400).json({ message: "Missing or expired passkey registration challenge" });
          return;
        }
        const credential = await this.passkeyService.verifyRegistration(
          user,
          response,
          expectedChallenge,
          name
        );
        res.status(201).json({
          verified: true,
          credential: {
            id: credential.id,
            name: credential.name,
            deviceType: credential.deviceType,
            backedUp: credential.backedUp,
            createdAt: credential.createdAt,
            lastUsedAt: credential.lastUsedAt
          }
        });
      } catch (err) {
        next(err);
      }
    };
    this.getAuthenticationOptions = async (req, res, next) => {
      try {
        const rawEmail = req.body?.email ?? req.query.email;
        const email = typeof rawEmail === "string" && rawEmail.trim() ? rawEmail.trim() : void 0;
        const options2 = await this.passkeyService.generateAuthenticationOptions(email);
        const handle = storeChallenge(options2.challenge);
        res.cookie("passkey_auth_challenge", handle, CHALLENGE_COOKIE_OPTIONS);
        res.json(options2);
      } catch (err) {
        next(err);
      }
    };
    this.verifyAuthentication = async (req, res, next) => {
      try {
        const handle = req.cookies?.passkey_auth_challenge;
        if (!handle || typeof handle !== "string") {
          res.status(400).json({ message: "Missing or expired passkey authentication challenge" });
          return;
        }
        const { response } = req.body || {};
        if (!response) {
          res.status(400).json({ message: "Missing passkey authentication response" });
          return;
        }
        res.clearCookie("passkey_auth_challenge", CLEAR_COOKIE_OPTIONS2);
        const expectedChallenge = consumeChallenge(handle);
        if (!expectedChallenge) {
          res.status(400).json({ message: "Missing or expired passkey authentication challenge" });
          return;
        }
        const result = await this.passkeyService.verifyAuthentication(
          response,
          expectedChallenge,
          req.ip
        );
        this.setSession(res, result.tokens);
        res.json({
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          emailVerified: result.user.isVerified,
          orgId: result.org.id
        });
      } catch (err) {
        next(err);
      }
    };
    this.listCredentials = async (req, res, next) => {
      try {
        const authUser = req.user;
        if (!authUser) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const credentials = await this.passkeyService.listCredentials(authUser.userId);
        res.json(
          credentials.map((c) => ({
            id: c.id,
            name: c.name,
            deviceType: c.deviceType,
            backedUp: c.backedUp,
            createdAt: c.createdAt,
            lastUsedAt: c.lastUsedAt
          }))
        );
      } catch (err) {
        next(err);
      }
    };
    this.deleteCredential = async (req, res, next) => {
      try {
        const authUser = req.user;
        if (!authUser) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const { id } = req.params;
        if (!id) {
          res.status(400).json({ message: "Credential ID required" });
          return;
        }
        await this.passkeyService.deleteCredential(id, authUser.userId);
        res.json({ success: true, message: "Passkey deleted" });
      } catch (err) {
        next(err);
      }
    };
  }
  setSession(res, tokens) {
    res.cookie("access", tokens.access, ACCESS_COOKIE2);
    res.cookie("refresh", tokens.refresh, REFRESH_COOKIE2);
  }
};

// server/api/middleware/loginAccountLimiter.ts
init_redis();
import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
var WINDOW_MS = 15 * 6e4;
var MAX_ATTEMPTS = 10;
var hits = /* @__PURE__ */ new Map();
function getNormalizedEmail(req) {
  const email = typeof req.body?.email === "string" ? req.body.email.toLowerCase().trim() : "";
  return email || null;
}
var cachedRedisClient = null;
var redisLimiter = null;
function getRedisLimiter() {
  const redisClient4 = getRedisClient();
  if (!redisClient4) {
    redisLimiter = null;
    cachedRedisClient = null;
    return null;
  }
  if (redisClient4 !== cachedRedisClient || !redisLimiter) {
    cachedRedisClient = redisClient4;
    redisLimiter = rateLimit({
      windowMs: WINDOW_MS,
      max: MAX_ATTEMPTS,
      standardHeaders: true,
      legacyHeaders: false,
      validate: false,
      passOnStoreError: true,
      keyGenerator: (req) => getNormalizedEmail(req) || "unknown",
      skip: (req) => !getNormalizedEmail(req),
      handler: (_req, res) => {
        res.setHeader("Retry-After", String(Math.ceil(WINDOW_MS / 1e3)));
        res.status(429).json({ message: "Too many login attempts for this account, please try again later" });
      },
      store: new RedisStore({
        sendCommand: (...args) => redisClient4.call(args[0] || "", ...args.slice(1)),
        prefix: "rl:login:"
      })
    });
  }
  return redisLimiter;
}
function loginAccountLimiter(req, res, next) {
  const email = getNormalizedEmail(req);
  if (!email) {
    next();
    return;
  }
  const limiter = getRedisLimiter();
  if (limiter) {
    limiter(req, res, next);
    return;
  }
  const cutoff = Date.now() - WINDOW_MS;
  const recent = (hits.get(email) ?? []).filter((t) => t > cutoff);
  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0] ?? Date.now();
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - Date.now()) / 1e3));
    res.setHeader("Retry-After", String(retryAfterSec));
    res.status(429).json({ message: "Too many login attempts for this account, please try again later" });
    return;
  }
  recent.push(Date.now());
  hits.set(email, recent);
  if (hits.size > 1e4) {
    for (const [k, v] of hits) {
      if (v.length === 0 || v[v.length - 1] < cutoff) hits.delete(k);
    }
  }
  next();
}
async function _resetLoginAccountLimiter() {
  hits.clear();
  redisLimiter = null;
  cachedRedisClient = null;
  const redisClient4 = getRedisClient();
  if (redisClient4 && typeof redisClient4.keys === "function") {
    try {
      const keys = await redisClient4.keys("rl:login:*");
      if (keys && keys.length > 0 && typeof redisClient4.del === "function") {
        await redisClient4.del(...keys);
      }
    } catch {
    }
  }
}
loginAccountLimiter._reset = _resetLoginAccountLimiter;

// server/api/routes/authRoutes.ts
init_config();
var router2 = Router2();
var redisClient = getRedisClient();
var authLimiter = rateLimit2({
  windowMs: 15 * 60 * 1e3,
  max: 5,
  message: "Too many auth attempts, please try again after 15 minutes",
  standardHeaders: true,
  legacyHeaders: false,
  store: redisClient ? new RedisStore2({
    sendCommand: (...args) => redisClient.call(args[0] || "", ...args.slice(1)),
    prefix: "rl:auth:"
  }) : void 0
});
var registerLimiter = rateLimit2({
  windowMs: 60 * 60 * 1e3,
  max: 3,
  message: "Too many accounts created from this IP, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  store: redisClient ? new RedisStore2({
    sendCommand: (...args) => redisClient.call(args[0] || "", ...args.slice(1)),
    prefix: "rl:register:"
  }) : void 0
});
var authService = sharedAuthService;
var oauthProviderClient = new DefaultOAuthProviderClient(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET
);
var oauthService = new OAuthService(
  userRepository,
  orgRepository,
  billingRepository,
  membershipRepository,
  oauthAccountRepository,
  authService,
  oauthProviderClient,
  twoFactorRepository,
  tokenService,
  {
    appUrl: APP_URL,
    googleClientId: GOOGLE_CLIENT_ID,
    githubClientId: GITHUB_CLIENT_ID,
    allowDevMock: IS_TEST
  },
  audit
);
var requireActiveUser2 = createRequireActiveUser(userRepository);
var authController = new AuthController(authService, jobQueue, oauthService);
var allowedRpOrigins = Array.from(new Set([RP_ORIGIN, ...CORS_ORIGINS].filter(Boolean)));
var passkeyService = new PasskeyService(
  passkeyRepository,
  userRepository,
  authService,
  {
    rpName: RP_NAME,
    rpID: RP_ID,
    rpOrigin: allowedRpOrigins
  }
);
var passkeyController = new PasskeyController(passkeyService);
router2.post("/register", registerLimiter, authController.register);
router2.post("/login", authLimiter, loginAccountLimiter, authController.login);
router2.post("/refresh", authController.refresh);
router2.post("/logout", authController.logout);
router2.get("/me", authenticate, requireActiveUser2, resolveTenant, authController.me);
router2.get("/oauth/:provider/url", authController.getOAuthUrl);
router2.get("/oauth/:provider/callback", authController.oauthCallback);
router2.post("/oauth/:provider/callback", authController.oauthCallback);
router2.get("/oauth/callback", authController.oauthCallback);
router2.post("/oauth/callback", authController.oauthCallback);
router2.post("/passkey/register/options", authenticate, requireActiveUser2, passkeyController.getRegistrationOptions);
router2.post("/passkey/register/verify", authenticate, requireActiveUser2, passkeyController.verifyRegistration);
router2.get("/passkey/login/options", authLimiter, passkeyController.getAuthenticationOptions);
router2.post("/passkey/login/options", authLimiter, passkeyController.getAuthenticationOptions);
router2.post("/passkey/login/verify", authLimiter, passkeyController.verifyAuthentication);
router2.get("/passkey/credentials", authenticate, requireActiveUser2, passkeyController.listCredentials);
router2.delete("/passkey/credentials/:id", authenticate, requireActiveUser2, passkeyController.deleteCredential);
router2.post("/2fa/verify", authLimiter, authController.verify2Fa);
router2.post("/2fa/setup", authenticate, requireActiveUser2, authController.setup2Fa);
router2.post("/2fa/enable", authenticate, requireActiveUser2, authController.enable2Fa);
router2.post("/2fa/disable", authenticate, requireActiveUser2, authController.disable2Fa);
router2.post("/verify-request", authLimiter, authController.requestVerification);
router2.get("/verify", authController.verify);
router2.post("/password-reset-request", authLimiter, authController.requestPasswordReset);
router2.post("/password-reset", authLimiter, authController.resetPassword);
router2.post("/invite-accept", authLimiter, authController.acceptInvite);
router2.get("/csrf", (req, res) => {
  const token = res.locals.csrfToken || req.cookies?.csrf_token || req.cookies?.["XSRF-TOKEN"];
  res.json({ csrfToken: token });
});

// server/api/routes/profileRoutes.ts
import { Router as Router3 } from "express";

// server/api/dtos/ProfileDTO.ts
import { z as z4 } from "zod";
var UpdateProfileSchema = z4.object({
  name: z4.string().min(3, "Name must be at least 3 characters").optional(),
  email: z4.string().email("Invalid email format").optional()
});
var ChangePasswordSchema = z4.object({
  currentPassword: z4.string().min(1, "Current password is required"),
  newPassword: z4.string().min(8, "New password must be at least 8 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter").regex(/[a-z]/, "Password must contain at least one lowercase letter").regex(/[0-9]/, "Password must contain at least one number")
});

// server/api/controllers/ProfileController.ts
init_config();
var ProfileController = class {
  // `authService` is used ONLY to mint the caller's replacement session after
  // a password change revokes every session (including theirs). All profile
  // rules stay in `ProfileService`.
  constructor(profileService, authService2) {
    this.profileService = profileService;
    this.authService = authService2;
    this.getProfile = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const user = await this.profileService.getProfile(authReq.user.userId);
        const response = {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString()
        };
        res.json(response);
      } catch (error) {
        next(error);
      }
    };
    this.updateProfile = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const parseResult = UpdateProfileSchema.safeParse(req.body);
        if (!parseResult.success) {
          throw new ValidationException("Invalid input data", parseResult.error.format());
        }
        const user = await this.profileService.updateProfile(authReq.user.userId, parseResult.data);
        const response = {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString()
        };
        res.json(response);
      } catch (error) {
        next(error);
      }
    };
    this.deleteAccount = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        await this.profileService.deleteAccount(authReq.user.userId);
        audit("user.account_deleted", authReq.user.userId);
        const clearOpts = { httpOnly: true, secure: IS_PROD, sameSite: "lax", path: "/" };
        res.clearCookie("access", clearOpts);
        res.clearCookie("refresh", clearOpts);
        res.clearCookie("token", clearOpts);
        res.json({ message: "Account deleted successfully" });
      } catch (error) {
        next(error);
      }
    };
    this.changePassword = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const parseResult = ChangePasswordSchema.safeParse(req.body);
        if (!parseResult.success) {
          throw new ValidationException("Invalid input", parseResult.error.format());
        }
        const { currentPassword, newPassword } = parseResult.data;
        await this.profileService.changePassword(authReq.user.userId, currentPassword, newPassword);
        const tokens = await this.authService.issueSession(authReq.user.userId, authReq.account ?? null, req.ip);
        const base = { httpOnly: true, secure: IS_PROD, sameSite: "lax", path: "/" };
        res.cookie("access", tokens.access, { ...base, maxAge: ACCESS_COOKIE_MAX_AGE_MS });
        res.cookie("refresh", tokens.refresh, { ...base, maxAge: REFRESH_COOKIE_MAX_AGE_MS });
        res.json({ message: "Password changed successfully" });
      } catch (error) {
        next(error);
      }
    };
  }
};

// server/api/controllers/MeController.ts
init_config();
var CLEAR_COOKIE_OPTIONS3 = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/"
};
var MeController = class {
  constructor(profileService) {
    this.profileService = profileService;
    this.exportData = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const dump = await this.profileService.exportUserData(authReq.user.userId);
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Content-Disposition", `attachment; filename="gdpr-export-${authReq.user.userId}.json"`);
        res.json(dump);
      } catch (error) {
        next(error);
      }
    };
    this.purgeAccount = async (req, res, next) => {
      try {
        const authReq = req;
        if (!authReq.user) {
          res.status(401).json({ message: "Unauthorized" });
          return;
        }
        const result = await this.profileService.purgeAccount(authReq.user.userId);
        res.clearCookie("access", CLEAR_COOKIE_OPTIONS3);
        res.clearCookie("refresh", CLEAR_COOKIE_OPTIONS3);
        res.clearCookie("token", CLEAR_COOKIE_OPTIONS3);
        res.json({
          message: "Account soft-deleted and scheduled for permanent purge in 30 days. Active sessions terminated and audit logs anonymized.",
          purgeDueAt: result.purgeDueAt
        });
      } catch (error) {
        next(error);
      }
    };
    this.getCsrf = async (req, res) => {
      const token = res.locals.csrfToken || req.cookies?.csrf_token || req.cookies?.["XSRF-TOKEN"];
      res.json({ csrfToken: token });
    };
  }
};

// server/api/routes/profileRoutes.ts
var router3 = Router3();
var profileController = new ProfileController(sharedProfileService, sharedAuthService);
var meController = new MeController(sharedProfileService);
var requireActiveUser3 = createRequireActiveUser(userRepository);
router3.get("/", authenticate, requireActiveUser3, resolveTenant, profileController.getProfile);
router3.put("/", authenticate, requireActiveUser3, resolveTenant, profileController.updateProfile);
router3.put("/password", authenticate, requireActiveUser3, resolveTenant, profileController.changePassword);
router3.delete("/", authenticate, requireActiveUser3, resolveTenant, profileController.deleteAccount);
router3.get("/export", authenticate, requireActiveUser3, resolveTenant, meController.exportData);
router3.delete("/purge", authenticate, requireActiveUser3, resolveTenant, meController.purgeAccount);

// server/api/routes/billingRoutes.ts
import { Router as Router4 } from "express";
import rateLimit3 from "express-rate-limit";
import { RedisStore as RedisStore3 } from "rate-limit-redis";
import { z as z5 } from "zod";

// server/domain/services/BillingService.ts
var DUNNING_GRACE_MS = 7 * 864e5;
var BillingService = class {
  constructor(subscriptions, orgs, uow = noopUnitOfWork, outbox) {
    this.subscriptions = subscriptions;
    this.orgs = orgs;
    this.uow = uow;
    this.outbox = outbox;
  }
  /**
   * Idempotency gate: returns false when this event was already processed
   * (Stripe retries). Call BEFORE applying anything; duplicates answer 200
   * without re-applying.
   */
  async claimEvent(eventId, type) {
    return this.subscriptions.recordWebhookEvent(eventId, type);
  }
  async forOrg(orgId) {
    const org = await this.orgs.findById(orgId);
    if (!org) throw new NotFoundException("Organization not found");
    const sub = await this.subscriptions.findByOrgId(orgId);
    if (!sub) throw new NotFoundException("Subscription not found");
    return sub;
  }
  async forSubscription(subscriptionId) {
    const sub = await this.subscriptions.findByProviderRef(subscriptionId);
    if (!sub) throw new NotFoundException("Subscription not found");
    return sub;
  }
  touch(sub) {
    sub.updatedAt = /* @__PURE__ */ new Date();
    return this.subscriptions.save(sub);
  }
  /** checkout.session.completed: wire the Stripe subscription to our org atomically. */
  async completeCheckout(input) {
    return this.uow.run(async () => {
      const sub = await this.forOrg(input.orgId);
      sub.plan = input.plan;
      sub.status = "active";
      sub.provider = "stripe";
      sub.providerRef = input.subscriptionId;
      if (input.customerId) sub.customerRef = input.customerId;
      if (input.seats !== void 0) sub.seats = input.seats;
      sub.graceUntil = null;
      await this.touch(sub);
      const org = await this.orgs.findById(input.orgId);
      if (org) {
        org.plan = input.plan;
        await this.orgs.save(org);
      }
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("billing", input.orgId, "billing.checkout.completed", {
            orgId: input.orgId,
            plan: input.plan,
            subscriptionId: input.subscriptionId,
            seats: sub.seats
          })
        );
      }
      return sub;
    });
  }
  /** customer.subscription.updated: mirror status/plan (price change = plan change) atomically. */
  async syncSubscription(input) {
    return this.uow.run(async () => {
      const sub = await this.forSubscription(input.subscriptionId);
      const mapped = mapStripeStatus(input.stripeStatus);
      sub.status = mapped.status;
      sub.graceUntil = mapped.grace ? new Date(Date.now() + DUNNING_GRACE_MS) : null;
      if (input.seats !== void 0) {
        sub.seats = input.seats;
      }
      if (input.pricePlan) {
        sub.plan = input.pricePlan;
        const org = await this.orgs.findById(sub.orgId);
        if (org) {
          org.plan = input.pricePlan;
          await this.orgs.save(org);
        }
      }
      await this.touch(sub);
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("billing", sub.orgId, "billing.subscription.updated", {
            orgId: sub.orgId,
            plan: sub.plan,
            status: sub.status,
            seats: sub.seats
          })
        );
      }
      return sub;
    });
  }
  /** Direct seat adjustment (e.g. from seats slider in billing settings). */
  async updateSeats(orgId, seats) {
    if (seats < 1) throw new BusinessException("Seats must be at least 1");
    return this.uow.run(async () => {
      const sub = await this.forOrg(orgId);
      sub.seats = seats;
      await this.touch(sub);
      return sub;
    });
  }
  /** customer.subscription.deleted: immediate loss of paid access (atomic with org downgrade & outbox). */
  async cancelSubscription(subscriptionId) {
    return this.uow.run(async () => {
      const sub = await this.forSubscription(subscriptionId);
      sub.status = "canceled";
      sub.graceUntil = null;
      await this.touch(sub);
      const org = await this.orgs.findById(sub.orgId);
      if (org) {
        org.plan = "free";
        await this.orgs.save(org);
      }
      if (this.outbox) {
        await this.outbox.save(
          OutboxEvent.create("billing", sub.orgId, "billing.subscription.canceled", {
            orgId: sub.orgId,
            subscriptionId
          })
        );
      }
      return sub;
    });
  }
  /** invoice.payment_failed: dunning starts — past_due WITH grace. */
  async recordPaymentFailure(subscriptionId) {
    const sub = await this.forSubscription(subscriptionId);
    sub.status = "past_due";
    sub.graceUntil = new Date(Date.now() + DUNNING_GRACE_MS);
    await this.touch(sub);
    return sub;
  }
  /** invoice.payment_succeeded: dunning ends. */
  async recordPaymentSuccess(subscriptionId) {
    const sub = await this.forSubscription(subscriptionId);
    if (sub.status === "past_due") {
      sub.status = "active";
    }
    sub.graceUntil = null;
    await this.touch(sub);
    return sub;
  }
  assertPlan(plan) {
    if (plan !== "pro" && plan !== "enterprise") {
      throw new BusinessException("Plan must be pro or enterprise");
    }
  }
};
function mapStripeStatus(status) {
  switch (status) {
    case "trialing":
      return { status: "trialing", grace: false };
    case "active":
      return { status: "active", grace: false };
    case "past_due":
    case "unpaid":
      return { status: "past_due", grace: true };
    case "canceled":
      return { status: "canceled", grace: false };
    default:
      return { status: "incomplete", grace: false };
  }
}

// server/api/routes/billingRoutes.ts
init_observability();
init_redis();
init_config();

// server/infrastructure/billing.ts
init_config();
import crypto18 from "crypto";
init_telemetry();
var StripeError = class extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
};
var stripeCircuit = getOrCreateCircuitBreaker("stripe", {
  failureThreshold: 5,
  resetTimeoutMs: 3e4,
  // Only trip the circuit on 5xx / network / timeout errors — never on 4xx client validation faults
  isFailure: (err) => !(err instanceof StripeError && err.status >= 400 && err.status < 500)
});
function basicAuth(secret) {
  return "Basic " + Buffer.from(secret + ":").toString("base64");
}
async function stripeFetch(secret, method, path8, params, idempotencyKey) {
  const url = "https://api.stripe.com" + path8;
  const headers = { Authorization: basicAuth(secret) };
  if (idempotencyKey && method === "POST") {
    headers["Idempotency-Key"] = idempotencyKey;
  }
  const init2 = {
    method,
    headers,
    signal: AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)
  };
  if (params) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    init2.body = new URLSearchParams(params).toString();
  }
  return startSpan(
    `http.stripe.${method}`,
    async (span) => {
      span.setAttribute("http.method", method);
      span.setAttribute("http.target", path8);
      return stripeCircuit.execute(async () => {
        const res = await fetch(url, init2);
        span.setAttribute("http.status_code", res.status);
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new StripeError(
            res.status,
            body?.error?.code ?? "stripe_error",
            body?.error?.message ?? "Stripe request failed"
          );
        }
        return body;
      });
    },
    { "peer.service": "stripe" }
  );
}
function verifyWebhookSignature(rawBody, header, secret, toleranceSec = 300) {
  if (!header || !secret) return false;
  const parts = header.split(",").map((p) => p.trim());
  const ts = parts.find((p) => p.startsWith("t="))?.slice(2);
  const sigs = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!ts || sigs.length === 0) return false;
  if (Math.abs(Date.now() / 1e3 - parseInt(ts, 10)) > toleranceSec) return false;
  const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
  const expected = crypto18.createHmac("sha256", secret).update(ts + ".").update(payload).digest();
  return sigs.some((s) => {
    try {
      const sig = Buffer.from(s, "hex");
      return sig.length === expected.length && crypto18.timingSafeEqual(sig, expected);
    } catch {
      return false;
    }
  });
}
var StripeClient = class {
  constructor(secretKey) {
    this.secretKey = secretKey;
  }
  get enabled() {
    return this.secretKey.length > 0;
  }
  /** Creates a subscription Checkout Session; forwards optional Idempotency-Key to Stripe. */
  async createCheckoutSession(input) {
    const qty = String(input.quantity ?? 1);
    const params = {
      mode: "subscription",
      "line_items[0][price]": input.priceId,
      "line_items[0][quantity]": qty,
      client_reference_id: input.orgId,
      "metadata[orgId]": input.orgId,
      "metadata[plan]": input.plan,
      "metadata[seats]": qty,
      "subscription_data[metadata][orgId]": input.orgId,
      "subscription_data[metadata][plan]": input.plan,
      "subscription_data[metadata][seats]": qty,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl
    };
    if (input.customerId) params.customer = input.customerId;
    else params.customer_email = input.customerEmail;
    const session = await stripeFetch(
      this.secretKey,
      "POST",
      "/v1/checkout/sessions",
      params,
      input.idempotencyKey
    );
    return { id: session.id, url: session.url };
  }
  /** Customer portal for self-serve upgrades/cancels/payment updates. */
  async createPortalSession(customerId, returnUrl, idempotencyKey) {
    const session = await stripeFetch(
      this.secretKey,
      "POST",
      "/v1/billing_portal/sessions",
      {
        customer: customerId,
        return_url: returnUrl
      },
      idempotencyKey
    );
    return { url: session.url };
  }
  /** Fetches a subscription (used when the webhook object lacks metadata). */
  async getSubscription(subscriptionId) {
    return stripeFetch(this.secretKey, "GET", `/v1/subscriptions/${subscriptionId}`);
  }
  /** Fetches invoices for a Stripe customer. */
  async listInvoices(customerId, limit = 10) {
    const res = await stripeFetch(this.secretKey, "GET", `/v1/invoices?customer=${customerId}&limit=${limit}`);
    return res?.data ?? [];
  }
};
function priceToPlan(priceId, map) {
  if (!priceId) return null;
  if (map.enterprise && priceId === map.enterprise) return "enterprise";
  if (map.pro && priceId === map.pro) return "pro";
  return null;
}

// server/api/routes/billingRoutes.ts
var router4 = Router4();
var requireActiveUser4 = createRequireActiveUser(userRepository);
var billingService = new BillingService(billingRepository, orgRepository, unitOfWork, outboxRepository);
var stripe = new StripeClient(STRIPE_SECRET_KEY);
var redisClient2 = getRedisClient();
var checkoutLimiter = rateLimit3({
  windowMs: 15 * 60 * 1e3,
  max: 10,
  message: "Too many billing attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  handler: (_req, res) => {
    res.setHeader("Retry-After", String(15 * 60));
    res.status(429).json({ message: "Too many billing attempts, please try again later" });
  },
  store: redisClient2 ? new RedisStore3({
    sendCommand: (...args) => redisClient2.call(args[0] || "", ...args.slice(1)),
    prefix: "rl:checkout:"
  }) : void 0
});
var CheckoutSchema = z5.object({
  plan: z5.enum(["pro", "enterprise"]),
  seats: z5.number().int().min(1).max(1e3).optional()
});
function toSubJson(sub, usedSeats = 1) {
  return {
    orgId: sub.orgId,
    plan: sub.plan,
    status: sub.status,
    provider: sub.provider,
    currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
    // Dunning visibility: UI shows "update payment method, N days left".
    access: sub.hasAccess(),
    graceUntil: sub.graceUntil?.toISOString() ?? null,
    hasPaymentMethod: sub.customerRef !== null,
    seats: sub.seats ?? 5,
    usedSeats
  };
}
router4.get("/subscription", authenticate, requireActiveUser4, resolveTenant, async (req, res, next) => {
  try {
    const r = req;
    const sub = await billingRepository.findByOrgId(r.tenant.orgId);
    if (!sub) {
      res.status(404).json({ message: "No subscription found for this workspace" });
      return;
    }
    const memberCount = await membershipRepository.countByOrg(r.tenant.orgId);
    res.json(toSubJson(sub, memberCount));
  } catch (error) {
    next(error);
  }
});
router4.post("/checkout", authenticate, requireActiveUser4, resolveTenant, authorizeAdmin, checkoutLimiter, async (req, res, next) => {
  try {
    if (!stripe.enabled) {
      res.status(501).json({ message: "Billing is not configured", code: "billing_not_configured" });
      return;
    }
    const parsed = CheckoutSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
    const r = req;
    const priceId = parsed.data.plan === "pro" ? STRIPE_PRICE_PRO : STRIPE_PRICE_ENTERPRISE;
    if (!priceId) {
      res.status(501).json({ message: `No price configured for plan ${parsed.data.plan}`, code: "billing_not_configured" });
      return;
    }
    const sub = await billingRepository.findByOrgId(r.tenant.orgId);
    const idempotencyKey = typeof req.headers["idempotency-key"] === "string" && req.headers["idempotency-key"].trim() || typeof req.headers["x-idempotency-key"] === "string" && req.headers["x-idempotency-key"].trim() || void 0;
    const session = await stripe.createCheckoutSession({
      orgId: r.tenant.orgId,
      plan: parsed.data.plan,
      priceId,
      customerEmail: r.account.email,
      customerId: sub?.customerRef ?? void 0,
      quantity: parsed.data.seats ?? 1,
      successUrl: `${APP_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${APP_URL}/billing`,
      idempotencyKey
    });
    audit("billing.checkout_created", r.account.id, { orgId: r.tenant.orgId, plan: parsed.data.plan, seats: parsed.data.seats ?? 1 });
    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});
var UpdateSeatsSchema = z5.object({
  seats: z5.number().int().min(1).max(1e3)
});
router4.post("/seats", authenticate, requireActiveUser4, resolveTenant, authorizeAdmin, async (req, res, next) => {
  try {
    const parsed = UpdateSeatsSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
    const r = req;
    const currentSub = await billingRepository.findByOrgId(r.tenant.orgId);
    if (stripe.enabled && currentSub?.plan === "free" && parsed.data.seats > (currentSub.seats ?? 5)) {
      res.status(403).json({
        message: "Upgrade to a paid plan via Checkout to add more seats",
        code: "upgrade_required"
      });
      return;
    }
    const sub = await billingService.updateSeats(r.tenant.orgId, parsed.data.seats);
    audit("billing.seats_updated", r.account.id, { orgId: r.tenant.orgId, seats: parsed.data.seats });
    const memberCount = await membershipRepository.countByOrg(r.tenant.orgId);
    res.json(toSubJson(sub, memberCount));
  } catch (error) {
    next(error);
  }
});
router4.post("/portal", authenticate, requireActiveUser4, resolveTenant, authorizeAdmin, checkoutLimiter, async (req, res, next) => {
  try {
    if (!stripe.enabled) {
      res.status(501).json({ message: "Billing is not configured", code: "billing_not_configured" });
      return;
    }
    const r = req;
    const sub = await billingRepository.findByOrgId(r.tenant.orgId);
    if (!sub?.customerRef) {
      res.status(400).json({ message: "No Stripe customer yet \u2014 subscribe first", code: "no_customer" });
      return;
    }
    const session = await stripe.createPortalSession(sub.customerRef, `${APP_URL}/billing`);
    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});
router4.get("/invoices", authenticate, requireActiveUser4, resolveTenant, authorizeAdmin, async (req, res, next) => {
  try {
    const r = req;
    const sub = await billingRepository.findByOrgId(r.tenant.orgId);
    if (!sub) {
      res.json([]);
      return;
    }
    if (stripe.enabled && sub.customerRef) {
      try {
        const stripeInvoices = await stripe.listInvoices(sub.customerRef);
        const mapped = stripeInvoices.map((inv) => ({
          id: inv.id,
          number: inv.number ?? (inv.id ? inv.id.slice(-8).toUpperCase() : "INV"),
          amount: (inv.amount_paid ?? inv.total ?? 0) / 100,
          currency: (inv.currency ?? "usd").toUpperCase(),
          status: inv.status === "paid" ? "paid" : inv.status === "open" ? "open" : "past_due",
          date: new Date((inv.created ?? Date.now() / 1e3) * 1e3).toISOString(),
          pdfUrl: inv.invoice_pdf ?? inv.hosted_invoice_url ?? null
        }));
        res.json(mapped);
        return;
      } catch (err) {
        logger.warn("[billing] failed to fetch stripe invoices, returning mock", { error: err });
      }
    }
    const mockInvoices = [
      {
        id: `inv_${r.tenant.orgId.slice(0, 8)}_1`,
        number: `INV-${(/* @__PURE__ */ new Date()).getFullYear()}-001`,
        amount: sub.plan === "enterprise" ? 299 : sub.plan === "pro" ? 29 * (sub.seats ?? 5) : 0,
        currency: "USD",
        status: sub.status === "past_due" ? "past_due" : "paid",
        date: new Date(Date.now() - 30 * 864e5).toISOString(),
        pdfUrl: null
      }
    ];
    res.json(mockInvoices);
  } catch (error) {
    next(error);
  }
});
var RecordUsageSchema = z5.object({
  eventName: z5.string().min(1).max(100),
  quantity: z5.number().int().min(1).default(1),
  idempotencyKey: z5.string().max(255).optional()
});
router4.post("/usage", authenticate, requireActiveUser4, resolveTenant, authorizeAdmin, async (req, res, next) => {
  try {
    const parsed = RecordUsageSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationException("Invalid input data", parsed.error.format());
    const r = req;
    const usageEvent = await billingRepository.recordUsage({
      orgId: r.tenant.orgId,
      eventName: parsed.data.eventName,
      quantity: parsed.data.quantity,
      idempotencyKey: parsed.data.idempotencyKey
    });
    res.status(201).json(usageEvent);
  } catch (error) {
    next(error);
  }
});
var webhook = Router4();
webhook.post("/", async (req, res, next) => {
  try {
    if (!STRIPE_WEBHOOK_SECRET) {
      res.status(503).json({ message: "Billing webhook not configured" });
      return;
    }
    const signature = req.headers["stripe-signature"];
    const raw = req.body;
    if (!Buffer.isBuffer(raw) || !verifyWebhookSignature(raw, signature, STRIPE_WEBHOOK_SECRET)) {
      res.status(401).json({ message: "Invalid webhook signature" });
      return;
    }
    const event = JSON.parse(raw.toString("utf-8"));
    const first = await billingService.claimEvent(event.id, event.type);
    if (!first) {
      res.json({ received: true, duplicate: true });
      return;
    }
    const obj = event.data?.object ?? {};
    switch (event.type) {
      case "checkout.session.completed": {
        const orgId = obj.metadata?.orgId ?? obj.client_reference_id;
        let plan = obj.metadata?.plan === "pro" || obj.metadata?.plan === "enterprise" ? obj.metadata.plan : null;
        let seats = obj.metadata?.seats ? parseInt(obj.metadata.seats, 10) : void 0;
        if ((!plan || seats === void 0) && obj.subscription) {
          const sub = await stripe.getSubscription(obj.subscription);
          if (!plan) {
            plan = priceToPlan(sub?.items?.data?.[0]?.price?.id, { pro: STRIPE_PRICE_PRO, enterprise: STRIPE_PRICE_ENTERPRISE });
          }
          if (seats === void 0 && sub?.items?.data?.[0]?.quantity) {
            seats = Number(sub.items.data[0].quantity);
          }
        }
        if (!orgId || !plan) {
          logger.warn("[billing] checkout completed without resolvable org/plan", { eventId: event.id });
          break;
        }
        const updated = await billingService.completeCheckout({
          orgId,
          plan,
          subscriptionId: obj.subscription ?? "unknown",
          customerId: obj.customer ?? null,
          seats
        });
        audit("billing.subscription_started", updated.orgId, { plan, seats: updated.seats, eventId: event.id });
        break;
      }
      case "customer.subscription.updated": {
        const priceId = obj?.items?.data?.[0]?.price?.id;
        const quantity = obj?.items?.data?.[0]?.quantity ?? obj?.quantity;
        const updated = await billingService.syncSubscription({
          subscriptionId: obj.id,
          stripeStatus: obj.status,
          pricePlan: priceToPlan(priceId, { pro: STRIPE_PRICE_PRO, enterprise: STRIPE_PRICE_ENTERPRISE }),
          seats: typeof quantity === "number" ? quantity : quantity ? parseInt(String(quantity), 10) : void 0
        });
        audit("billing.subscription_updated", updated.orgId, { status: updated.status, seats: updated.seats, eventId: event.id });
        break;
      }
      case "customer.subscription.deleted": {
        const updated = await billingService.cancelSubscription(obj.id);
        audit("billing.subscription_canceled", updated.orgId, { eventId: event.id });
        break;
      }
      case "invoice.payment_failed": {
        const subscriptionId = obj.subscription ?? obj.subscription_details?.subscription;
        if (!subscriptionId) {
          logger.warn("[billing] payment_failed without subscription", { eventId: event.id });
          break;
        }
        const updated = await billingService.recordPaymentFailure(subscriptionId);
        audit("billing.payment_failed", updated.orgId, { graceUntil: updated.graceUntil, eventId: event.id });
        try {
          const admins = await userRepository.findAllByOrg(updated.orgId);
          const admin = admins.find((u) => u.role === "admin") ?? admins[0];
          const email = obj.customer_email ?? admin?.email;
          if (email && jobQueue) {
            const nowMs = Date.now();
            jobQueue.enqueue("billing.dunning", {
              orgId: updated.orgId,
              subscriptionId,
              email,
              day: 0,
              graceUntil: updated.graceUntil?.toISOString()
            }).catch(() => void 0);
            jobQueue.enqueue("billing.dunning", {
              orgId: updated.orgId,
              subscriptionId,
              email,
              day: 3,
              graceUntil: updated.graceUntil?.toISOString()
            }, { runAt: new Date(nowMs + 3 * 864e5) }).catch(() => void 0);
            jobQueue.enqueue("billing.dunning", {
              orgId: updated.orgId,
              subscriptionId,
              email,
              day: 7,
              graceUntil: updated.graceUntil?.toISOString()
            }, { runAt: new Date(nowMs + 7 * 864e5) }).catch(() => void 0);
          }
        } catch (queueErr) {
          logger.warn("[billing] failed to enqueue dunning email jobs", { error: queueErr });
        }
        break;
      }
      case "invoice.payment_succeeded": {
        const subscriptionId = obj.subscription;
        if (subscriptionId) {
          const updated = await billingService.recordPaymentSuccess(subscriptionId);
          audit("billing.payment_succeeded", updated.orgId, { eventId: event.id });
        }
        break;
      }
      default:
        logger.info("[billing] unhandled event type", { type: event.type, eventId: event.id });
    }
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

// server/api/routes/workspaceRoutes.ts
import { Router as Router5 } from "express";

// server/api/controllers/WorkspaceController.ts
var WorkspaceController = class {
  constructor(membershipRepository4, orgRepository2, subscriptionRepository2, tokenService2 = defaultTokenService) {
    this.membershipRepository = membershipRepository4;
    this.orgRepository = orgRepository2;
    this.subscriptionRepository = subscriptionRepository2;
    this.tokenService = tokenService2;
    this.listWorkspaces = async (req, res, next) => {
      try {
        const r = req;
        if (!r.account) {
          res.status(401).json({ error: "Unauthorized" });
          return;
        }
        const workspaces = await this.membershipRepository.findAllByUser(r.account.id);
        res.json(
          workspaces.map((w) => ({
            id: w.organization.id,
            name: w.organization.name,
            slug: w.organization.slug,
            plan: w.organization.plan,
            status: w.organization.status,
            role: w.membership.role,
            joinedAt: w.membership.createdAt.toISOString(),
            isCurrent: w.organization.id === r.tenant?.orgId
          }))
        );
      } catch (err) {
        next(err);
      }
    };
    this.createWorkspace = async (req, res, next) => {
      try {
        const r = req;
        if (!r.account) {
          res.status(401).json({ error: "Unauthorized" });
          return;
        }
        const { name } = req.body || {};
        if (!name || typeof name !== "string" || name.trim().length < 2) {
          throw new ValidationException("Validation failed", {
            name: "Workspace name must be at least 2 characters"
          });
        }
        const cleanName = name.trim();
        const slug = this.tokenService.slugify(cleanName);
        const orgId = globalThis.crypto.randomUUID();
        const org = new Organization(orgId, cleanName, slug, "free", "active", /* @__PURE__ */ new Date());
        await this.orgRepository.save(org);
        await this.subscriptionRepository.save(new Subscription(org.id, "free", "trialing"));
        const membership = Membership.create(r.account.id, org.id, "admin");
        await this.membershipRepository.save(membership);
        audit("workspace.created", r.account.id, {
          targetId: org.id,
          name: cleanName,
          slug
        });
        res.status(201).json({
          id: org.id,
          name: org.name,
          slug: org.slug,
          plan: org.plan,
          status: org.status,
          role: membership.role,
          joinedAt: membership.createdAt.toISOString(),
          isCurrent: true
        });
      } catch (err) {
        next(err);
      }
    };
  }
};

// server/api/routes/workspaceRoutes.ts
var router5 = Router5();
var requireActiveUser5 = createRequireActiveUser(userRepository);
var workspaceController = new WorkspaceController(
  membershipRepository,
  orgRepository,
  subscriptionRepository,
  tokenService
);
router5.get("/", authenticate, requireActiveUser5, resolveTenant, workspaceController.listWorkspaces);
router5.post("/", authenticate, requireActiveUser5, resolveTenant, workspaceController.createWorkspace);
var workspaceRoutes_default = router5;

// server/api/routes/apiKeyRoutes.ts
import { Router as Router6 } from "express";

// server/api/controllers/ApiKeyController.ts
import { z as z6 } from "zod";
var CreateApiKeySchema = z6.object({
  name: z6.string().trim().min(2, "API key name must be at least 2 characters").max(100),
  scopes: z6.array(z6.string().trim().min(1).max(64)).min(1).max(32).optional(),
  expiresInDays: z6.number().int().min(1).max(3650).optional()
});
var ApiKeyController = class {
  constructor(apiKeyService2) {
    this.apiKeyService = apiKeyService2;
    this.list = async (req, res, next) => {
      try {
        const r = req;
        const keys = await this.apiKeyService.listApiKeys(r.tenant.orgId);
        const items = keys.map((k) => ({
          id: k.id,
          name: k.name,
          keyPrefix: k.keyPrefix,
          scopes: k.scopes,
          expiresAt: k.expiresAt?.toISOString() ?? null,
          lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
          createdAt: k.createdAt.toISOString()
        }));
        const { cursor, limit } = parsePaginationParams(req.query, 50, 100);
        let filteredKeys = items;
        if (cursor) {
          const decoded = decodeCursor(cursor);
          if (decoded?.id) {
            const cursorIndex = filteredKeys.findIndex((k) => k.id === decoded.id);
            if (cursorIndex >= 0) {
              filteredKeys = filteredKeys.slice(cursorIndex + 1);
            }
          }
        }
        const paginated = paginateWithCursor(filteredKeys, limit, (k) => ({ id: k.id }));
        res.setHeader("X-Next-Cursor", paginated.nextCursor || "");
        res.setHeader("X-Has-More", String(paginated.hasMore));
        const isLegacyUnpaginated = !req.baseUrl.includes("/v1") && !req.originalUrl.includes("/v1") && req.query.cursor === void 0 && req.query.limit === void 0;
        if (isLegacyUnpaginated) {
          res.json(items);
        } else {
          res.json(paginated);
        }
      } catch (err) {
        next(err);
      }
    };
    this.create = async (req, res, next) => {
      try {
        const r = req;
        const parsed = CreateApiKeySchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationException("Invalid API key data", parsed.error.format());
        }
        const { name, scopes, expiresInDays } = parsed.data;
        const actorId = r.account?.id || r.user?.userId || "unknown";
        const { apiKey, rawKey } = await this.apiKeyService.createApiKey(
          actorId,
          r.tenant.orgId,
          name,
          scopes ?? ["*"],
          expiresInDays
        );
        audit("api_key.created", actorId, {
          targetId: apiKey.id,
          name: apiKey.name,
          keyPrefix: apiKey.keyPrefix,
          orgId: r.tenant.orgId
        });
        res.status(201).json({
          id: apiKey.id,
          name: apiKey.name,
          keyPrefix: apiKey.keyPrefix,
          rawKey,
          // returned once upon creation
          scopes: apiKey.scopes,
          expiresAt: apiKey.expiresAt?.toISOString() ?? null,
          createdAt: apiKey.createdAt.toISOString()
        });
      } catch (err) {
        next(err);
      }
    };
    this.revoke = async (req, res, next) => {
      try {
        const r = req;
        const id = req.params.id;
        await this.apiKeyService.revokeApiKey(id, r.tenant.orgId);
        audit("api_key.revoked", r.account?.id || r.user?.userId || "system", {
          targetId: id,
          orgId: r.tenant.orgId
        });
        res.json({ message: "API key revoked successfully" });
      } catch (err) {
        next(err);
      }
    };
  }
};

// server/domain/services/ApiKeyService.ts
import crypto19 from "crypto";
var ApiKeyService = class {
  constructor(apiKeyRepository2) {
    this.apiKeyRepository = apiKeyRepository2;
  }
  async createApiKey(userId, orgId, name, scopes = ["*"], expiresInDays) {
    if (!name || name.trim().length < 2) {
      throw new ValidationException("Validation failed", { name: "API key name must be at least 2 characters" });
    }
    const random = crypto19.randomBytes(24).toString("base64url");
    const rawKey = `sk_live_${random}`;
    const keyPrefix = `sk_live_${random.slice(0, 6)}...`;
    const keyHash = crypto19.createHash("sha256").update(rawKey).digest("hex");
    const expiresAt = expiresInDays && expiresInDays > 0 ? new Date(Date.now() + expiresInDays * 864e5) : null;
    const apiKey = new ApiKey(
      globalThis.crypto.randomUUID(),
      orgId,
      userId,
      name.trim(),
      keyPrefix,
      keyHash,
      scopes.length > 0 ? scopes : ["*"],
      expiresAt,
      null,
      /* @__PURE__ */ new Date()
    );
    await this.apiKeyRepository.save(apiKey);
    return { apiKey, rawKey };
  }
  async listApiKeys(orgId) {
    return this.apiKeyRepository.findAllByOrg(orgId);
  }
  async revokeApiKey(id, orgId) {
    const existing = await this.apiKeyRepository.findById(id, orgId);
    if (!existing) {
      throw new NotFoundException("API key not found");
    }
    await this.apiKeyRepository.delete(id, orgId);
  }
  async verifyApiKey(rawKey) {
    if (!rawKey || !rawKey.startsWith("sk_live_")) {
      return null;
    }
    const keyHash = crypto19.createHash("sha256").update(rawKey).digest("hex");
    const apiKey = await this.apiKeyRepository.findByHash(keyHash);
    if (!apiKey) return null;
    if (apiKey.isExpired()) {
      return null;
    }
    await this.apiKeyRepository.updateLastUsed(apiKey.id, apiKey.orgId);
    return apiKey;
  }
};

// server/api/routes/apiKeyRoutes.ts
var router6 = Router6();
var apiKeyService = new ApiKeyService(apiKeyRepository);
var apiKeyController = new ApiKeyController(apiKeyService);
var requireActiveUser6 = createRequireActiveUser(userRepository);
router6.get("/", authenticate, requireActiveUser6, resolveTenant, authorizeAdmin, apiKeyController.list);
router6.post("/", authenticate, requireActiveUser6, resolveTenant, authorizeAdmin, apiKeyController.create);
router6.delete("/:id", authenticate, requireActiveUser6, resolveTenant, authorizeAdmin, apiKeyController.revoke);

// server/api/routes/auditLogRoutes.ts
import { Router as Router7 } from "express";

// server/api/controllers/AuditLogController.ts
var AuditLogController = class {
  constructor(auditLogRepository2) {
    this.auditLogRepository = auditLogRepository2;
    this.query = async (req, res, next) => {
      try {
        const r = req;
        const actorId = typeof req.query.actorId === "string" ? req.query.actorId : void 0;
        const event = typeof req.query.event === "string" ? req.query.event : void 0;
        const { cursor, limit } = parsePaginationParams(req.query, 50, 100);
        let offset = req.query.offset ? parseInt(req.query.offset, 10) : 0;
        if (isNaN(offset) || offset < 0) offset = 0;
        if (cursor) {
          const decoded = decodeCursor(cursor);
          if (decoded?.offset !== void 0 && !isNaN(decoded.offset)) {
            offset = decoded.offset;
          }
        }
        const result = await this.auditLogRepository.query({
          orgId: r.tenant.orgId,
          actorId,
          event,
          limit,
          offset
        });
        const nextOffset = offset + result.entries.length;
        const hasMore = nextOffset < result.total;
        const nextCursor = hasMore ? encodeCursor({ offset: nextOffset }) : null;
        const entries = result.entries.map((e) => ({
          id: e.id,
          timestamp: e.timestamp.toISOString(),
          event: e.event,
          actorId: e.actorId,
          orgId: e.orgId,
          details: e.details
        }));
        res.setHeader("X-Next-Cursor", nextCursor || "");
        res.setHeader("X-Has-More", String(hasMore));
        res.json({
          entries,
          total: result.total,
          limit,
          offset,
          data: entries,
          pagination: {
            nextCursor,
            hasMore,
            limit
          },
          nextCursor,
          hasMore
        });
      } catch (err) {
        next(err);
      }
    };
  }
};

// server/api/routes/auditLogRoutes.ts
var router7 = Router7();
var auditLogController = new AuditLogController(auditLogRepository);
var requireActiveUser7 = createRequireActiveUser(userRepository);
router7.get("/", authenticate, requireActiveUser7, resolveTenant, authorizeAdmin, auditLogController.query);

// server/api/routes/adminJobRoutes.ts
import { Router as Router8 } from "express";
import rateLimit4 from "express-rate-limit";
var router8 = Router8();
var requireActiveUser8 = createRequireActiveUser(userRepository);
var dlqReplayLimiter = rateLimit4({
  windowMs: 60 * 1e3,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.setHeader("Retry-After", "60");
    res.status(429).json({ message: "Too many DLQ replay requests; please slow down." });
  }
});
router8.get("/dead", authenticate, requireActiveUser8, resolveTenant, authorizeAdmin, async (req, res, next) => {
  try {
    const r = req;
    const rawLimit = typeof req.query.limit === "string" ? parseInt(req.query.limit, 10) : 50;
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, rawLimit), 200) : 50;
    const jobs = await jobQueue.listDeadJobs(limit, r.tenant.orgId);
    const stats2 = await jobQueue.getStats();
    res.json({ jobs, stats: stats2 });
  } catch (err) {
    next(err);
  }
});
router8.post("/:id/replay", authenticate, requireActiveUser8, resolveTenant, authorizeAdmin, dlqReplayLimiter, async (req, res, next) => {
  try {
    const r = req;
    const id = parseInt(String(req.params.id), 10);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ message: "Invalid job id" });
      return;
    }
    const replayed = await jobQueue.replayDeadJob(id, r.tenant.orgId);
    if (!replayed) {
      res.status(404).json({ message: "Dead job not found in this workspace" });
      return;
    }
    audit("jobs.dlq_replayed", r.account.id, { orgId: r.tenant.orgId, jobId: id });
    res.json({ replayed: true, id });
  } catch (err) {
    next(err);
  }
});

// server/api/routes/webhookRoutes.ts
import { Router as Router9 } from "express";

// server/api/dtos/WebhookDTO.ts
import { z as z7 } from "zod";
var CreateWebhookEndpointSchema = z7.object({
  url: z7.string().url("Invalid webhook URL format"),
  description: z7.string().max(255).optional().nullable(),
  events: z7.array(z7.string()).default(["*"]),
  secret: z7.string().min(16, "Secret must be at least 16 characters").optional()
});
var UpdateWebhookEndpointSchema = z7.object({
  url: z7.string().url("Invalid webhook URL format").optional(),
  description: z7.string().max(255).optional().nullable(),
  events: z7.array(z7.string()).optional(),
  isActive: z7.boolean().optional()
});

// server/api/controllers/WebhookController.ts
function maskWebhookSecret(secret) {
  if (!secret || secret.length <= 10) return "whsec_\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
  return `${secret.slice(0, 10)}\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022`;
}
var WebhookController = class {
  constructor(webhookRepository2, webhookDispatcher2, jobQueue2) {
    this.webhookRepository = webhookRepository2;
    this.webhookDispatcher = webhookDispatcher2;
    this.jobQueue = jobQueue2;
    this.list = async (req, res, next) => {
      try {
        const r = req;
        const endpoints = await this.webhookRepository.listEndpoints(r.tenant.orgId);
        const items = endpoints.map((ep) => ({
          id: ep.id,
          orgId: ep.orgId,
          url: ep.url,
          secret: maskWebhookSecret(ep.secret),
          description: ep.description,
          events: ep.events,
          isActive: ep.isActive,
          createdAt: ep.createdAt.toISOString(),
          updatedAt: ep.updatedAt.toISOString()
        }));
        const { cursor, limit } = parsePaginationParams(
          req.query,
          50,
          100
        );
        let filtered = items;
        if (cursor) {
          const decoded = decodeCursor(cursor);
          if (decoded?.id) {
            const idx = filtered.findIndex((ep) => ep.id === decoded.id);
            if (idx >= 0) filtered = filtered.slice(idx + 1);
          }
        }
        const paginated = paginateWithCursor(filtered, limit, (ep) => ({ id: ep.id }));
        res.setHeader("X-Next-Cursor", paginated.nextCursor || "");
        res.setHeader("X-Has-More", String(paginated.hasMore));
        const isLegacy = !req.baseUrl.includes("/v1") && !req.originalUrl.includes("/v1") && req.query.cursor === void 0 && req.query.limit === void 0;
        if (isLegacy) {
          res.json(items);
        } else {
          res.json(paginated);
        }
      } catch (err) {
        next(err);
      }
    };
    this.create = async (req, res, next) => {
      try {
        const r = req;
        const parsed = CreateWebhookEndpointSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationException("Invalid webhook data", parsed.error.format());
        }
        const dto = parsed.data;
        await assertSafeWebhookUrl(dto.url);
        const endpoint = WebhookEndpoint.create(
          r.tenant.orgId,
          dto.url,
          dto.events,
          dto.description ?? null,
          dto.secret
        );
        await this.webhookRepository.saveEndpoint(endpoint);
        audit("webhook.created", r.account?.id || "unknown", {
          endpointId: endpoint.id,
          url: endpoint.url,
          orgId: r.tenant.orgId,
          events: endpoint.events
        });
        const response = {
          id: endpoint.id,
          orgId: endpoint.orgId,
          url: endpoint.url,
          secret: endpoint.secret,
          description: endpoint.description,
          events: endpoint.events,
          isActive: endpoint.isActive,
          createdAt: endpoint.createdAt.toISOString(),
          updatedAt: endpoint.updatedAt.toISOString()
        };
        res.status(201).json(response);
      } catch (err) {
        next(err);
      }
    };
    this.getById = async (req, res, next) => {
      try {
        const r = req;
        const endpoint = await this.webhookRepository.findEndpointById(
          req.params.id,
          r.tenant.orgId
        );
        if (!endpoint) {
          res.status(404).json({ message: "Webhook endpoint not found" });
          return;
        }
        res.json({
          id: endpoint.id,
          orgId: endpoint.orgId,
          url: endpoint.url,
          secret: maskWebhookSecret(endpoint.secret),
          description: endpoint.description,
          events: endpoint.events,
          isActive: endpoint.isActive,
          createdAt: endpoint.createdAt.toISOString(),
          updatedAt: endpoint.updatedAt.toISOString()
        });
      } catch (err) {
        next(err);
      }
    };
    this.delete = async (req, res, next) => {
      try {
        const r = req;
        const deleted = await this.webhookRepository.deleteEndpoint(
          req.params.id,
          r.tenant.orgId
        );
        if (!deleted) {
          res.status(404).json({ message: "Webhook endpoint not found" });
          return;
        }
        audit("webhook.deleted", r.account?.id || "unknown", {
          endpointId: req.params.id,
          orgId: r.tenant.orgId
        });
        res.json({ message: "Webhook endpoint deleted successfully" });
      } catch (err) {
        next(err);
      }
    };
    this.testPing = async (req, res, next) => {
      try {
        const r = req;
        const endpoint = await this.webhookRepository.findEndpointById(
          req.params.id,
          r.tenant.orgId
        );
        if (!endpoint) {
          res.status(404).json({ message: "Webhook endpoint not found" });
          return;
        }
        const pingResult = await this.webhookDispatcher.testPing(endpoint);
        audit("webhook.pinged", r.account?.id || "unknown", {
          endpointId: endpoint.id,
          orgId: r.tenant.orgId,
          success: pingResult.success,
          statusCode: pingResult.statusCode
        });
        res.json(pingResult);
      } catch (err) {
        next(err);
      }
    };
    this.listDeliveries = async (req, res, next) => {
      try {
        const r = req;
        const endpointId = req.params.id || req.query.endpointId || void 0;
        const rawLimit = req.query.limit ? parseInt(String(req.query.limit), 10) : 50;
        const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 50;
        const rawOffset = req.query.offset ? parseInt(String(req.query.offset), 10) : 0;
        const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
        const deliveries = await this.webhookRepository.listDeliveries(
          r.tenant.orgId,
          endpointId,
          limit,
          offset
        );
        const items = deliveries.map((d) => ({
          id: d.id,
          endpointId: d.endpointId,
          orgId: d.orgId,
          eventId: d.eventId,
          eventType: d.eventType,
          payload: d.payload,
          responseStatus: d.responseStatus,
          responseBody: d.responseBody,
          error: d.error,
          durationMs: d.durationMs,
          status: d.status,
          attempts: d.attempts,
          deliveredAt: d.deliveredAt ? d.deliveredAt.toISOString() : null,
          createdAt: d.createdAt.toISOString()
        }));
        res.json({
          data: items,
          total: items.length,
          limit,
          offset
        });
      } catch (err) {
        next(err);
      }
    };
    this.replayDelivery = async (req, res, next) => {
      try {
        const r = req;
        const deliveryId = req.params.deliveryId;
        const delivery = await this.webhookRepository.findDeliveryById(deliveryId, r.tenant.orgId);
        if (!delivery) {
          res.status(404).json({ message: "Delivery not found or not in workspace" });
          return;
        }
        const endpoint = await this.webhookRepository.findEndpointById(
          delivery.endpointId,
          r.tenant.orgId
        );
        if (!endpoint) {
          res.status(404).json({ message: "Associated endpoint no longer exists" });
          return;
        }
        await this.webhookRepository.updateDelivery(delivery.id, r.tenant.orgId, {
          status: "pending",
          attempts: delivery.attempts + 1,
          error: null
        });
        await this.jobQueue.enqueue(
          "webhook.deliver",
          {
            deliveryId: delivery.id,
            endpointId: endpoint.id,
            orgId: r.tenant.orgId,
            eventType: delivery.eventType,
            payload: delivery.payload,
            url: endpoint.url
          },
          { maxAttempts: 10 }
        );
        audit("webhook.replayed", r.account?.id || "unknown", {
          deliveryId: delivery.id,
          endpointId: endpoint.id,
          orgId: r.tenant.orgId
        });
        res.json({
          message: "Webhook delivery re-queued successfully",
          deliveryId: delivery.id
        });
      } catch (err) {
        next(err);
      }
    };
  }
};

// server/api/routes/webhookRoutes.ts
var router9 = Router9();
var webhookController = new WebhookController(
  webhookRepository,
  webhookDispatcher,
  jobQueue
);
var requireActiveUser9 = createRequireActiveUser(userRepository);
router9.get("/", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.list);
router9.post("/", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.create);
router9.get("/:id", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.getById);
router9.delete("/:id", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.delete);
router9.post("/:id/test", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.testPing);
router9.get("/:id/deliveries", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.listDeliveries);
router9.post("/deliveries/:deliveryId/replay", authenticate, requireActiveUser9, resolveTenant, authorizeAdmin, webhookController.replayDelivery);

// server/api/routes/meRoutes.ts
import { Router as Router10 } from "express";
var router10 = Router10();
var meController2 = new MeController(sharedProfileService);
var requireActiveUser10 = createRequireActiveUser(userRepository);
router10.get("/export", authenticate, requireActiveUser10, resolveTenant, meController2.exportData);
router10.delete("/purge", authenticate, requireActiveUser10, resolveTenant, meController2.purgeAccount);
router10.get("/csrf", meController2.getCsrf);

// server/api/middleware/idempotency.ts
init_config();
import crypto20 from "crypto";
import jwt3 from "jsonwebtoken";
var localInFlightKeys = /* @__PURE__ */ new Set();
var IN_PROGRESS_LEASE_MS = 2 * 60 * 1e3;
var COMPLETED_TTL_MS = 24 * 60 * 60 * 1e3;
function resolveVerifiedCallerScope(req) {
  const existingUserId = req.account?.id || req.user?.userId || null;
  const existingOrgId = req.tenant?.orgId || req.user?.orgId || null;
  if (existingUserId) {
    return {
      userId: existingUserId,
      orgId: existingOrgId,
      scopePrefix: `u:${existingUserId}:o:${existingOrgId ?? "none"}`
    };
  }
  const authHeader = req.headers.authorization;
  const cookieToken = req.cookies?.access ?? req.cookies?.token;
  let token;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (cookieToken && typeof cookieToken === "string") {
    token = cookieToken;
  }
  if (token) {
    try {
      const payload = jwt3.verify(token, JWT_SECRET);
      if (payload?.userId && !payload.purpose) {
        const requestedOrg = typeof req.headers["x-organization-id"] === "string" && req.headers["x-organization-id"] || typeof req.cookies?.active_org_id === "string" && req.cookies.active_org_id || payload.orgId || null;
        return {
          userId: payload.userId,
          orgId: requestedOrg,
          scopePrefix: `u:${payload.userId}:o:${requestedOrg ?? "none"}`
        };
      }
    } catch {
      return { userId: null, orgId: null, scopePrefix: "anon" };
    }
  }
  return { userId: null, orgId: null, scopePrefix: "anon" };
}
function shouldCacheStatus(statusCode) {
  if (statusCode === 401 || statusCode === 403 || statusCode === 429) return false;
  return statusCode >= 200 && statusCode < 500;
}
function handleExistingRecord(existing, callerScope, requestHash, idempotencyKey, res) {
  if (existing.userId && existing.userId !== callerScope.userId || existing.orgId && existing.orgId !== callerScope.orgId) {
    res.status(403).json({
      message: "Idempotency-Key belongs to another tenant or actor.",
      code: "IDEMPOTENCY_FORBIDDEN"
    });
    return true;
  }
  if (existing.requestHash !== requestHash) {
    res.status(422).json({
      message: "Idempotency-Key already used with different request payload.",
      code: "IDEMPOTENCY_CONFLICT"
    });
    return true;
  }
  if (existing.status === "in_progress") {
    res.status(409).json({
      message: "A request with this Idempotency-Key is already in progress.",
      code: "IDEMPOTENCY_IN_PROGRESS"
    });
    return true;
  }
  res.setHeader("Idempotency-Replayed", "true");
  res.setHeader("Idempotency-Key", idempotencyKey);
  res.status(existing.responseStatus);
  try {
    const parsed = JSON.parse(existing.responseBody);
    res.json(parsed);
  } catch {
    res.send(existing.responseBody);
  }
  return true;
}
function createIdempotencyMiddleware(store) {
  let requestCounter = 0;
  return function idempotencyMiddleware(req, res, next) {
    if (req.method !== "POST") {
      next();
      return;
    }
    const rawKey = req.headers["idempotency-key"] || req.headers["x-idempotency-key"];
    if (!rawKey) {
      next();
      return;
    }
    const idempotencyKey = String(rawKey).trim();
    if (idempotencyKey.length === 0 || idempotencyKey.length > 255) {
      res.status(400).json({ message: "Invalid Idempotency-Key header length. Must be between 1 and 255 characters." });
      return;
    }
    const callerScope = resolveVerifiedCallerScope(req);
    const scopedKey = `${callerScope.scopePrefix}:${idempotencyKey}`;
    const bodyString = req.body ? JSON.stringify(req.body) : "";
    const requestHash = crypto20.createHash("sha256").update(`${req.method}:${req.originalUrl || req.url}:${bodyString}`).digest("hex");
    const now9 = /* @__PURE__ */ new Date();
    const nowIso = now9.toISOString();
    (async () => {
      let reservedInDb = false;
      try {
        requestCounter += 1;
        if (requestCounter % 100 === 0 && store.pruneExpired) {
          void store.pruneExpired(nowIso).catch(() => {
          });
        }
        if (typeof store.tryReserve === "function") {
          const reserveRes = await store.tryReserve({
            key: scopedKey,
            orgId: callerScope.orgId,
            userId: callerScope.userId,
            requestPath: req.originalUrl || req.url,
            requestHash,
            createdAt: nowIso,
            expiresAt: new Date(now9.getTime() + IN_PROGRESS_LEASE_MS).toISOString()
          });
          if (reserveRes.outcome === "existing") {
            const expiresAt = new Date(reserveRes.record.expiresAt);
            if (expiresAt > now9) {
              handleExistingRecord(reserveRes.record, callerScope, requestHash, idempotencyKey, res);
              return;
            }
          }
          reservedInDb = true;
        } else {
          const existing = await store.get(scopedKey);
          if (existing && new Date(existing.expiresAt) > now9) {
            handleExistingRecord(existing, callerScope, requestHash, idempotencyKey, res);
            return;
          }
          if (localInFlightKeys.has(scopedKey)) {
            res.status(409).json({
              message: "A request with this Idempotency-Key is already in progress.",
              code: "IDEMPOTENCY_IN_PROGRESS"
            });
            return;
          }
          localInFlightKeys.add(scopedKey);
        }
        const originalSend = res.send;
        let bodySent = null;
        let persisted = false;
        res.send = function(chunk) {
          bodySent = chunk;
          return originalSend.apply(this, arguments);
        };
        const cleanupAborted = () => {
          localInFlightKeys.delete(scopedKey);
          if (reservedInDb && !persisted && store.release) {
            void store.release(scopedKey).catch(() => {
            });
          }
        };
        res.on("close", cleanupAborted);
        res.on("finish", () => {
          localInFlightKeys.delete(scopedKey);
          if (shouldCacheStatus(res.statusCode) && bodySent != null) {
            persisted = true;
            const bodyToStore = typeof bodySent === "string" ? bodySent : JSON.stringify(bodySent);
            const expiresAt = new Date(Date.now() + COMPLETED_TTL_MS);
            const scopedReq = req;
            const orgId = scopedReq.tenant?.orgId || callerScope.orgId || null;
            const userId = scopedReq.user?.userId || scopedReq.account?.id || callerScope.userId || null;
            void store.upsert({
              key: scopedKey,
              orgId,
              userId,
              requestPath: req.originalUrl || req.url,
              requestHash,
              responseStatus: res.statusCode,
              responseBody: bodyToStore,
              status: "completed",
              createdAt: nowIso,
              expiresAt: expiresAt.toISOString()
            });
          } else if (reservedInDb && store.release) {
            void store.release(scopedKey).catch(() => {
            });
          }
        });
        next();
      } catch (err) {
        localInFlightKeys.delete(scopedKey);
        if (reservedInDb && store.release) {
          void store.release(scopedKey).catch(() => {
          });
        }
        next(err);
      }
    })();
  };
}
var idempotency = createIdempotencyMiddleware(idempotencyStore);

// server/api/middleware/csrf.ts
init_config();
import crypto21 from "crypto";
var CSRF_COOKIE_NAME = "csrf_token";
var XSRF_COOKIE_NAME = "XSRF-TOKEN";
var CSRF_COOKIE_OPTIONS = {
  httpOnly: false,
  // Must be readable by client JavaScript for double-submit
  secure: IS_PROD,
  sameSite: "lax",
  path: "/"
};
var SAFE_METHODS = /* @__PURE__ */ new Set(["GET", "HEAD", "OPTIONS"]);
var WEBHOOK_EXACT_PATHS = /* @__PURE__ */ new Set([
  "/api/billing/webhook",
  "/api/v1/billing/webhook",
  "/billing/webhook"
]);
function constantTimeMatch(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto21.timingSafeEqual(bufA, bufB);
}
function csrfProtection(req, res, next) {
  let token = req.cookies?.[CSRF_COOKIE_NAME] || req.cookies?.[XSRF_COOKIE_NAME];
  if (!token || typeof token !== "string") {
    token = crypto21.randomBytes(32).toString("hex");
    res.cookie(CSRF_COOKIE_NAME, token, CSRF_COOKIE_OPTIONS);
    res.cookie(XSRF_COOKIE_NAME, token, CSRF_COOKIE_OPTIONS);
  }
  res.locals.csrfToken = token;
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }
  const normalizedPath = (req.path || "").replace(/\/+$/, "");
  if (WEBHOOK_EXACT_PATHS.has(normalizedPath)) {
    return next();
  }
  const hasCookieSession = Boolean(
    (req.cookies?.access || req.cookies?.token || req.cookies?.refresh) && !req.headers.authorization?.startsWith("Bearer ")
  );
  if (hasCookieSession) {
    const rawHeader = req.headers["x-csrf-token"] ?? req.headers["x-xsrf-token"] ?? req.headers["csrf-token"];
    const headerToken = typeof rawHeader === "string" ? rawHeader : void 0;
    if (!headerToken || !constantTimeMatch(headerToken, token)) {
      res.status(403).json({
        code: "CSRF_INVALID",
        message: "CSRF token missing or invalid"
      });
      return;
    }
  }
  next();
}

// server/infrastructure/seo/seoMiddleware.ts
import express from "express";
import fs5 from "fs";

// src/seo/seoConfig.ts
var SITE_NAME = "Clean Architecture";
var DEFAULT_OG_IMAGE_PATH = "/og-image.png";
var SEO_ROUTES = [
  {
    path: "/",
    canonicalPath: "/",
    title: "Clean Architecture \u2014 Production Multi-Tenant SaaS Kit",
    description: "Production-grade TypeScript Multi-Tenant SaaS foundation with Domain-Driven Design, automated tenancy & architecture tripwires, TOTP 2FA, Passkeys, Stripe billing, and SQLite-to-PostgreSQL parity.",
    indexable: true,
    changefreq: "weekly",
    priority: "1.0",
    prerender: {
      badge: "Production B2B SaaS Foundation",
      heading: "Clean Architecture Multi-Tenant SaaS Kit",
      summary: "Ship real B2B SaaS products faster without architectural drift. Strict Domain-Driven Design boundaries, mechanical tenancy isolation tests, enterprise authentication, and $0 local development.",
      highlights: [
        "Strict DDD layers enforced by automated CI architecture and tenancy tripwires",
        "Enterprise identity: short-lived JWT + rotating refresh tokens, TOTP 2FA, Passkeys, and OAuth",
        "Multi-tenant workspaces, RBAC roles, API keys, webhooks, and Stripe seat/subscription billing",
        "Offline local SQLite development with seamless production parity on PostgreSQL, Redis, and S3"
      ],
      links: [
        { label: "Sign in to Demo Workspace", href: "/login" },
        { label: "Create a Workspace Account", href: "/register" }
      ]
    }
  },
  {
    path: "/login",
    canonicalPath: "/login",
    title: "Sign in \u2014 Clean Architecture",
    description: "Sign in to your Clean Architecture SaaS workspace using email & password, FIDO2 Passkeys, OAuth, or try the instant 1-click Demo Admin account.",
    indexable: true,
    changefreq: "monthly",
    priority: "0.8",
    prerender: {
      badge: "Enterprise Authentication",
      heading: "Sign in to Clean Architecture",
      summary: "Access your multi-tenant workspace with rotating session security, TOTP two-factor authentication, WebAuthn Passkeys, or explore the live demo workspace.",
      highlights: [
        "1-click Demo Admin access for instant live evaluation",
        "Phishing-resistant WebAuthn / FIDO2 Passkey sign-in",
        "Google & GitHub OAuth with CSRF state protection and MFA enforcement"
      ],
      links: [
        { label: "Create an Account", href: "/register" },
        { label: "Platform Overview", href: "/" }
      ]
    }
  },
  {
    path: "/register",
    canonicalPath: "/register",
    title: "Create account \u2014 Clean Architecture",
    description: "Create a new multi-tenant workspace on Clean Architecture and start building production B2B SaaS features on strict Domain-Driven Design boundaries.",
    indexable: true,
    changefreq: "monthly",
    priority: "0.8",
    prerender: {
      badge: "Workspace Onboarding",
      heading: "Create Your SaaS Workspace",
      summary: "Provision an isolated organization workspace with role-based access control, audit logging, API keys, and built-in billing foundations.",
      highlights: [
        "Automatic organization & owner membership provisioning",
        "Bcrypt password hashing and email verification workflow",
        "Ready for team invitations, API keys, and Stripe plan upgrades"
      ],
      links: [
        { label: "Already have an account? Sign in", href: "/login" },
        { label: "Platform Overview", href: "/" }
      ]
    }
  },
  // Authenticated workspace & security-token routes: explicit noindex, nofollow
  {
    path: "/docs",
    canonicalPath: "/docs",
    title: "Documentation \u2014 Clean Architecture",
    description: "Interactive architecture guide, C4 & request-lifecycle diagrams, security model, and vertical-slice SaaS playbook.",
    indexable: false
  },
  {
    path: "/pricing",
    canonicalPath: "/pricing",
    title: "Pricing \u2014 Clean Architecture",
    description: "Workspace subscription tiers from Free to Pro and Enterprise.",
    indexable: false
  },
  {
    path: "/billing",
    canonicalPath: "/billing",
    title: "Billing \u2014 Clean Architecture",
    description: "Manage workspace subscription plans, seats, and billing portal.",
    indexable: false
  },
  {
    path: "/profile",
    canonicalPath: "/profile",
    title: "Settings \u2014 Clean Architecture",
    description: "Manage account profile, two-factor authentication, passkeys, and GDPR data controls.",
    indexable: false
  },
  {
    path: "/workspaces",
    canonicalPath: "/workspaces",
    title: "Workspaces \u2014 Clean Architecture",
    description: "Switch organizations, manage team members, and send workspace invitations.",
    indexable: false
  },
  {
    path: "/api-keys",
    canonicalPath: "/api-keys",
    title: "API Keys \u2014 Clean Architecture",
    description: "Create and revoke scoped programmatic API keys for your workspace.",
    indexable: false
  },
  {
    path: "/admin/audit-logs",
    canonicalPath: "/admin/audit-logs",
    title: "Audit Logs \u2014 Clean Architecture",
    description: "Inspect immutable security and compliance audit events across your workspace.",
    indexable: false
  },
  {
    path: "/invite",
    canonicalPath: "/invite",
    title: "Accept invite \u2014 Clean Architecture",
    description: "Accept your team invitation to join a Clean Architecture workspace.",
    indexable: false
  },
  {
    path: "/forgot-password",
    canonicalPath: "/forgot-password",
    title: "Forgot password \u2014 Clean Architecture",
    description: "Request a secure password reset link for your Clean Architecture account.",
    indexable: false
  },
  {
    path: "/reset-password",
    canonicalPath: "/reset-password",
    title: "Reset password \u2014 Clean Architecture",
    description: "Set a new password for your Clean Architecture account.",
    indexable: false
  },
  {
    path: "/password-reset",
    canonicalPath: "/reset-password",
    title: "Reset password \u2014 Clean Architecture",
    description: "Set a new password for your Clean Architecture account.",
    indexable: false
  }
];
var ROUTE_BY_PATH = new Map(
  SEO_ROUTES.map((route) => [route.path, route])
);
function normalizeBaseUrl(baseUrl) {
  const trimmed = (baseUrl || "http://localhost:40001").trim();
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}
function normalizePathname(rawPath) {
  const withoutQuery = (rawPath || "/").split("?")[0]?.split("#")[0] || "/";
  const withLeading = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
  if (withLeading.length > 1 && withLeading.endsWith("/")) {
    return withLeading.slice(0, -1);
  }
  return withLeading;
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function resolveRouteSeo(rawPath, baseUrl) {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const pathname = normalizePathname(rawPath);
  const matched = ROUTE_BY_PATH.get(pathname);
  const title = matched?.title ?? SITE_NAME;
  const description = matched?.description ?? SEO_ROUTES[0].description;
  const indexable = matched ? matched.indexable : false;
  const robots = indexable ? "index, follow" : "noindex, nofollow";
  const canonicalPath = matched?.canonicalPath ?? pathname;
  const canonicalUrl = `${cleanBase}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const ogImageUrl = `${cleanBase}${DEFAULT_OG_IMAGE_PATH}`;
  const structuredGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${cleanBase}/#website`,
        name: SITE_NAME,
        url: `${cleanBase}/`,
        description: SEO_ROUTES[0].description,
        inLanguage: ["en", "fr", "ar"]
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${cleanBase}/#software`,
        name: "Clean Architecture Multi-Tenant SaaS Kit",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web, Linux, macOS, Windows",
        url: `${cleanBase}/`,
        image: ogImageUrl,
        description: SEO_ROUTES[0].description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD"
        }
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { "@id": `${cleanBase}/#website` }
      }
    ]
  };
  const jsonLd = JSON.stringify(structuredGraph).replace(/</g, "\\u003c");
  const prerenderHtml = matched?.prerender ? renderPrerenderSectionHtml(matched.prerender) : '<div class="min-h-screen bg-background flex items-center justify-center"><p class="text-foreground font-medium">Loading...</p></div>';
  return {
    pathname,
    title,
    description,
    robots,
    indexable,
    canonicalUrl,
    ogImageUrl,
    jsonLd,
    prerenderHtml
  };
}
function renderPrerenderSectionHtml(section) {
  const highlightsHtml = section.highlights.map((item) => `<li class="text-sm text-slate-600">${escapeHtml(item)}</li>`).join("");
  const linksHtml = section.links.map(
    (link) => `<a href="${escapeHtml(link.href)}" class="text-sm font-medium text-slate-900 underline underline-offset-4">${escapeHtml(link.label)}</a>`
  ).join(" ");
  return [
    '<main class="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center px-6 py-16">',
    '  <article class="max-w-2xl mx-auto text-center space-y-4">',
    `    <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">${escapeHtml(section.badge)}</p>`,
    `    <h1 class="text-3xl font-bold tracking-tight text-slate-900">${escapeHtml(section.heading)}</h1>`,
    `    <p class="text-base text-slate-600">${escapeHtml(section.summary)}</p>`,
    `    <ul class="mt-6 space-y-2 text-left list-disc list-inside">${highlightsHtml}</ul>`,
    `    <nav aria-label="Primary links" class="pt-4 flex flex-wrap items-center justify-center gap-6">${linksHtml}</nav>`,
    "  </article>",
    "</main>"
  ].join("\n");
}
function injectSeoIntoHtml(templateHtml, rawPath, baseUrl) {
  const seo = resolveRouteSeo(rawPath, baseUrl);
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(seo.canonicalUrl);
  const safeOgImage = escapeHtml(seo.ogImageUrl);
  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  const replaceMetaByName = (name, content) => {
    const pattern = new RegExp(`<meta\\s+name=["']${name}["'][^>]*>`, "i");
    const tag = `<meta name="${name}" content="${content}" />`;
    if (pattern.test(html)) {
      html = html.replace(pattern, tag);
    } else {
      html = html.replace("</head>", `  ${tag}
</head>`);
    }
  };
  const replaceMetaByProperty = (property, content) => {
    const pattern = new RegExp(`<meta\\s+property=["']${property}["'][^>]*>`, "i");
    const tag = `<meta property="${property}" content="${content}" />`;
    if (pattern.test(html)) {
      html = html.replace(pattern, tag);
    } else {
      html = html.replace("</head>", `  ${tag}
</head>`);
    }
  };
  replaceMetaByName("description", safeDesc);
  replaceMetaByName("robots", seo.robots);
  replaceMetaByProperty("og:type", "website");
  replaceMetaByProperty("og:site_name", escapeHtml(SITE_NAME));
  replaceMetaByProperty("og:title", safeTitle);
  replaceMetaByProperty("og:description", safeDesc);
  replaceMetaByProperty("og:url", safeCanonical);
  replaceMetaByProperty("og:image", safeOgImage);
  replaceMetaByProperty("og:image:width", "1200");
  replaceMetaByProperty("og:image:height", "630");
  replaceMetaByProperty("og:image:alt", "Clean Architecture Multi-Tenant SaaS Kit");
  replaceMetaByName("twitter:card", "summary_large_image");
  replaceMetaByName("twitter:title", safeTitle);
  replaceMetaByName("twitter:description", safeDesc);
  replaceMetaByName("twitter:image", safeOgImage);
  const canonicalPattern = /<link\s+rel=["']canonical["'][^>]*>/i;
  const canonicalTag = `<link rel="canonical" href="${safeCanonical}" />`;
  if (canonicalPattern.test(html)) {
    html = html.replace(canonicalPattern, canonicalTag);
  } else {
    html = html.replace("</head>", `  ${canonicalTag}
</head>`);
  }
  const jsonLdPattern = /<script\s+id=["']seo-jsonld["'][^>]*>[\s\S]*?<\/script>/i;
  const jsonLdTag = `<script id="seo-jsonld" type="application/ld+json">${seo.jsonLd}</script>`;
  if (jsonLdPattern.test(html)) {
    html = html.replace(jsonLdPattern, jsonLdTag);
  } else {
    html = html.replace("</head>", `  ${jsonLdTag}
</head>`);
  }
  html = html.replace(
    /<div\s+id=["']root["']\s*>(?:<!--seo-prerender-start-->[\s\S]*?<!--seo-prerender-end-->)?\s*<\/div>/i,
    `<div id="root"><!--seo-prerender-start-->${seo.prerenderHtml}<!--seo-prerender-end--></div>`
  );
  return html;
}
function buildRobotsTxt(baseUrl) {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const disallowed = [
    "/api/",
    "/uploads/",
    "/admin/",
    "/billing",
    "/pricing",
    "/profile",
    "/workspaces",
    "/api-keys",
    "/docs",
    "/invite",
    "/forgot-password",
    "/reset-password",
    "/password-reset"
  ];
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /login",
    "Allow: /register",
    ...disallowed.map((p) => `Disallow: ${p}`),
    "",
    `Sitemap: ${cleanBase}/sitemap.xml`,
    ""
  ].join("\n");
}
function buildSitemapXml(baseUrl, extraEntries = []) {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const staticEntries = SEO_ROUTES.filter((r) => r.indexable).map((r) => ({
    loc: `${cleanBase}${r.canonicalPath === "/" ? "/" : r.canonicalPath}`,
    lastmod: today,
    changefreq: r.changefreq ?? "weekly",
    priority: r.priority ?? "0.7"
  }));
  const allEntries = [...staticEntries, ...extraEntries];
  const urlNodes = allEntries.map(
    (entry) => [
      "  <url>",
      `    <loc>${escapeHtml(entry.loc)}</loc>`,
      entry.lastmod ? `    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>` : "",
      entry.changefreq ? `    <changefreq>${escapeHtml(entry.changefreq)}</changefreq>` : "",
      entry.priority ? `    <priority>${escapeHtml(entry.priority)}</priority>` : "",
      "  </url>"
    ].filter(Boolean).join("\n")
  ).join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    "</urlset>",
    ""
  ].join("\n");
}
function buildLlmsTxt(baseUrl) {
  const cleanBase = normalizeBaseUrl(baseUrl);
  return [
    "# Clean Architecture \u2014 Production Multi-Tenant SaaS Kit",
    "",
    "> Full-stack TypeScript Multi-Tenant SaaS boilerplate enforcing strict Domain-Driven Design (DDD), mechanical architecture & tenancy CI tripwires, enterprise authentication (JWT rotation, TOTP 2FA, WebAuthn Passkeys, OAuth), Stripe billing, Transactional Outbox, and $0 SQLite-to-PostgreSQL parity.",
    "",
    "## Canonical Entry Points",
    `- [Platform Home](${cleanBase}/): Overview of the Clean Architecture SaaS starter.`,
    `- [Live Demo Sign-In](${cleanBase}/login): Sign in or use 1-click Demo Admin access.`,
    `- [Create Workspace](${cleanBase}/register): Provision a multi-tenant workspace.`,
    `- [Sitemap](${cleanBase}/sitemap.xml): Machine-readable XML index of public pages.`,
    "",
    "## Architectural Highlights",
    "- **Pure Domain Core (`server/domain/`)**: Zero framework, ORM, HTTP, or database driver imports, verified on every test run by `architecture-guard.test.ts`.",
    "- **Mechanical Multi-Tenancy (`server/tenancy-guard.test.ts`)**: Introspects tenant-scoped SQL queries to prevent cross-organization data leaks (`org_id` isolation).",
    "- **Enterprise Identity & Immediate Revocation**: Short-lived access tokens, rotating hashed refresh tokens with reuse chain revocation, live active-user/membership checks, TOTP 2FA, and Passkeys.",
    "- **Durable Async Side Effects**: Transactional Outbox (`outbox_events`) + lease-based background `JobQueue` + SSRF-hardened webhook delivery.",
    "- **Hybrid SEO & Prerendering**: Route-aware Open Graph, Twitter Cards, JSON-LD structured data, dynamic `sitemap.xml` / `robots.txt`, and pre-rendered semantic HTML.",
    ""
  ].join("\n");
}

// server/infrastructure/seo/seoMiddleware.ts
init_config();
var dynamicSitemapProvider = null;
function createSeoDiscoveryRouter(baseUrl = APP_URL) {
  const router11 = express.Router();
  router11.get("/robots.txt", (_req, res) => {
    res.status(200).type("text/plain; charset=utf-8").setHeader("Cache-Control", "public, max-age=3600").send(buildRobotsTxt(baseUrl));
  });
  router11.get("/sitemap.xml", async (_req, res, next) => {
    try {
      const extra = dynamicSitemapProvider ? await dynamicSitemapProvider() : [];
      res.status(200).type("application/xml; charset=utf-8").setHeader("Cache-Control", "public, max-age=3600").send(buildSitemapXml(baseUrl, extra));
    } catch (err) {
      next(err);
    }
  });
  router11.get("/llms.txt", (_req, res) => {
    res.status(200).type("text/plain; charset=utf-8").setHeader("Cache-Control", "public, max-age=3600").send(buildLlmsTxt(baseUrl));
  });
  return router11;
}
function createSeoSpaFallbackHandler(indexHtmlPath, baseUrl = APP_URL) {
  let cachedTemplate = null;
  return (req, res, next) => {
    try {
      if (!cachedTemplate) {
        cachedTemplate = fs5.readFileSync(indexHtmlPath, "utf8");
      }
      const seo = resolveRouteSeo(req.path, baseUrl);
      if (!seo.indexable) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
      }
      const html = injectSeoIntoHtml(cachedTemplate, req.path, baseUrl);
      res.status(200).type("text/html; charset=utf-8").send(html);
    } catch (err) {
      next(err);
    }
  };
}

// server/app.ts
var app = express2();
app.set("trust proxy", TRUST_PROXY === "0" ? 0 : 1);
var redisStatus = REDIS_URL ? "enabled" : "none";
logger.info(`[config] trust proxy=${TRUST_PROXY} redis=${redisStatus}`);
if (IS_PROD && TRUST_PROXY === "0") {
  logger.warn("[config] WARNING: IS_PROD is true but TRUST_PROXY=0. Reverse proxy headers will be ignored, causing all clients to share the proxy IP.");
}
if (TRUST_PROXY === "1" && !PROXY_HEADERS_SEEN) {
  logger.warn("[config] WARNING: TRUST_PROXY=1 but no proxy headers seen. Client IP detection requires reverse proxy (X-Forwarded-For) in front of the application.");
}
var warnedNoProxyHeader = false;
app.use((req, _res, next) => {
  if (TRUST_PROXY !== "0" && !warnedNoProxyHeader && !req.headers["x-forwarded-for"]) {
    warnedNoProxyHeader = true;
    logger.warn("[config] WARNING: TRUST_PROXY=1 but no proxy headers (X-Forwarded-For) seen on incoming request.");
  }
  next();
});
var redisClient3 = getRedisClient();
var apiLimiter = rateLimit5({
  windowMs: 15 * 60 * 1e3,
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes",
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  validate: { xForwardedForHeader: false },
  handler: (_req, res) => {
    res.setHeader("Retry-After", String(15 * 60));
    res.status(429).json({ message: "Too many requests from this IP, please try again after 15 minutes" });
  },
  store: redisClient3 ? new RedisStore4({
    sendCommand: (...args) => redisClient3.call(args[0] || "", ...args.slice(1)),
    prefix: "rl:api:"
  }) : void 0
});
app.use("/api/billing/webhook", express2.raw({ type: "application/json" }), webhook);
app.use("/api/v1/billing/webhook", express2.raw({ type: "application/json" }), webhook);
app.use("/api", apiLimiter);
app.use("/api", (_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});
app.use(express2.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());
app.use(csrfProtection);
app.use(requestId);
app.use(metricsMiddleware);
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(
  helmet({
    contentSecurityPolicy: IS_PROD ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'", "https:"],
        frameSrc: ["'self'"],
        frameAncestors: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"]
      }
    } : false
  })
);
app.use(morgan(IS_PROD ? "combined" : "dev"));
if (!IS_PROD) {
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
var v1Router = express2.Router();
v1Router.use(idempotency);
v1Router.use("/auth", router2);
v1Router.use("/users", router);
v1Router.use("/profile", router3);
v1Router.use("/me", router10);
v1Router.use("/billing", router4);
v1Router.use("/workspaces", workspaceRoutes_default);
v1Router.use("/api-keys", router6);
v1Router.use("/admin/audit-logs", router7);
v1Router.use("/admin/jobs", router8);
v1Router.use("/webhooks", router9);
var draining = false;
var liveHealthHandler = (_req, res) => {
  res.status(200).json({
    status: "alive",
    uptime: process.uptime(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
};
var readyHealthHandler = async (_req, res) => {
  if (draining) {
    res.status(503).json({
      status: "draining",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    return;
  }
  try {
    const start = Date.now();
    if (DATABASE_URL) {
      const { getPgPool: getPgPool2 } = await Promise.resolve().then(() => (init_pg(), pg_exports));
      await getPgPool2().query("SELECT 1");
    } else {
      if (!db.open) {
        throw new Error("Database connection is closed");
      }
      db.prepare("SELECT 1").get();
    }
    const dbLatencyMs = Date.now() - start;
    const memory = process.memoryUsage();
    let queueStats;
    try {
      queueStats = await jobQueue.getStats();
    } catch {
      queueStats = void 0;
    }
    res.status(200).json({
      status: "ready",
      uptime: process.uptime(),
      checks: {
        database: "healthy",
        dbLatencyMs,
        ...DATABASE_URL ? { pgPool: getPgPoolStats() } : {},
        ...queueStats ? { queue: queueStats } : {},
        memory: {
          heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
          rssMb: Math.round(memory.rss / 1024 / 1024)
        }
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (err) {
    logger.error("[health] readiness check failed", { error: err?.message });
    res.status(503).json({
      status: "unhealthy",
      error: IS_PROD ? "Service dependency unavailable" : err.message,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
};
var okHealthHandler = (_req, res) => {
  res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
};
v1Router.get("/health/live", liveHealthHandler);
v1Router.get("/health/ready", readyHealthHandler);
v1Router.get("/health", okHealthHandler);
var requireActiveUserOps = createRequireActiveUser(userRepository);
v1Router.get("/metrics", authenticate, requireActiveUserOps, authorizeAdmin, async (req, res) => {
  const metrics = await getMetricsSnapshot();
  const queueStats = await Promise.resolve(jobQueue.getStats()).catch(() => void 0);
  const pgPool = getPgPoolStats();
  const cacheStats = cache.getStats();
  const circuitBreakers = getCircuitBreakerSnapshots();
  const wantsProm = req.query.format === "prometheus" || typeof req.headers.accept === "string" && req.headers.accept.includes("text/plain");
  if (wantsProm) {
    res.setHeader("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
    res.send(formatPrometheusMetrics(metrics, { pgPool, queue: queueStats, cache: cacheStats }));
    return;
  }
  res.json({
    metrics,
    saturation: {
      pgPool,
      queue: queueStats,
      cache: cacheStats,
      circuitBreakers
    },
    at: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.use("/api/v1", v1Router);
logger.warn(`[legacy-api] /api is deprecated and scheduled for sunset on ${LEGACY_API_SUNSET}. Migrate callers to /api/v1.`);
var legacyApiShim = (_req, res, next) => {
  res.setHeader("Deprecation", "true");
  res.setHeader("Sunset", LEGACY_API_SUNSET);
  res.setHeader("Warning", '299 - "This API endpoint is deprecated. Please migrate to /api/v1."');
  next();
};
app.use("/api", legacyApiShim, v1Router);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not Found", message: "API endpoint not found" });
});
var uploadsDir = path5.resolve(DATA_DIR || path5.resolve(process.cwd(), "data"), "uploads");
if (!fs6.existsSync(uploadsDir)) {
  fs6.mkdirSync(uploadsDir, { recursive: true });
}
app.use(
  "/uploads",
  authenticate,
  requireActiveUserOps,
  (req, res, next) => {
    const authedUser = req.user;
    const orgMatch = /^\/orgs\/([^/]+)\//.exec(req.path);
    if (orgMatch && authedUser?.orgId && orgMatch[1] !== authedUser.orgId) {
      res.status(403).json({ error: "Forbidden", message: "Cannot access files belonging to another workspace" });
      return;
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "attachment");
    next();
  },
  express2.static(uploadsDir, { dotfiles: "deny" })
);
var publicDiagramsDir = path5.resolve(process.cwd(), "public", "diagrams");
if (fs6.existsSync(publicDiagramsDir)) {
  app.use(
    "/diagrams",
    (_req, res, next) => {
      if (IS_PROD) {
        res.setHeader(
          "Content-Security-Policy",
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; frame-ancestors 'self'; object-src 'none'"
        );
      }
      next();
    },
    express2.static(publicDiagramsDir)
  );
}
var publicFontsDir = path5.resolve(process.cwd(), "public", "fonts");
if (fs6.existsSync(publicFontsDir)) {
  app.use("/fonts", express2.static(publicFontsDir, { maxAge: "30d" }));
}
app.get(["/documentation", "/documentation/*"], (_req, res) => {
  res.redirect(302, "/docs");
});
app.use(createSeoDiscoveryRouter());
if (IS_PROD && !IS_VERCEL) {
  const distDir = path5.resolve(process.cwd(), "dist");
  const indexHtmlPath = path5.join(distDir, "index.html");
  if (fs6.existsSync(distDir) && fs6.existsSync(indexHtmlPath)) {
    app.use(express2.static(distDir, { index: false }));
    app.get(/^(?!\/api\/).*/, createSeoSpaFallbackHandler(indexHtmlPath));
  }
}
app.use(errorHandler);

// server/vercel-handler.ts
init_config();

// server/infrastructure/db/migrate.ts
import fs7 from "fs";
import path6 from "path";
import crypto22 from "crypto";
import { fileURLToPath } from "url";
init_config();
var MIGRATIONS_DIR2 = MIGRATIONS_DIR || path6.join(path6.dirname(fileURLToPath(import.meta.url)), "migrations");
function now7() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function uid3() {
  return crypto22.randomUUID();
}
function migrate(target = db) {
  target.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY, applied_at TEXT NOT NULL
  )`);
  const applied = new Set(
    target.prepare("SELECT version FROM schema_migrations").all().map((r) => r.version)
  );
  const files = fs7.readdirSync(MIGRATIONS_DIR2).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const version = path6.basename(file, ".sql");
    if (applied.has(version)) continue;
    const sql = fs7.readFileSync(path6.join(MIGRATIONS_DIR2, file), "utf-8");
    const txn = target.transaction(() => {
      target.exec(sql);
      target.prepare("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)").run(version, now7());
    });
    txn();
    console.log(`[migrate] applied ${version}`);
  }
  const hasMemberships = target.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='memberships'").get();
  if (hasMemberships) {
    const unlinked = target.prepare(`
      SELECT u.id, u.org_id, u.role, u.created_at
      FROM users u
      LEFT JOIN memberships m ON u.id = m.user_id AND u.org_id = m.org_id
      WHERE m.id IS NULL
    `).all();
    if (unlinked.length > 0) {
      const insertMem = target.prepare(`
        INSERT INTO memberships (id, user_id, org_id, role, created_at)
        VALUES (?, ?, ?, ?, ?)
      `);
      const txn = target.transaction(() => {
        for (const u of unlinked) {
          insertMem.run(uid3(), u.id, u.org_id, u.role || "user", u.created_at || now7());
        }
      });
      txn();
    }
  }
  importLegacyUsers(target);
}
function ensureDefaultOrg(target) {
  const existing = target.prepare("SELECT id FROM organizations WHERE slug = ?").get("default");
  if (existing) return existing.id;
  const id = uid3();
  target.prepare(
    "INSERT INTO organizations (id, name, slug, plan, status, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, "Default workspace", "default", "free", "active", now7());
  target.prepare(
    `INSERT INTO subscriptions (org_id, plan, status, provider, provider_ref, current_period_end, created_at, updated_at)
       VALUES (?, 'free', 'active', 'manual', NULL, NULL, ?, ?)`
  ).run(id, now7(), now7());
  return id;
}
function importLegacyUsers(target) {
  const count = target.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  if (count > 0) return;
  const legacyPath = path6.join(process.cwd(), "data", "users.json");
  if (!fs7.existsSync(legacyPath)) return;
  try {
    const raw = JSON.parse(fs7.readFileSync(legacyPath, "utf-8"));
    if (!Array.isArray(raw) || raw.length === 0) return;
    const orgId = ensureDefaultOrg(target);
    const insert = target.prepare(
      `INSERT OR IGNORE INTO users
       (id, name, email, password, org_id, created_at, is_active, role, failed_attempts, locked_until, email_verified_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const txn = target.transaction(() => {
      for (const u of raw) {
        insert.run(
          u.id ?? uid3(),
          u.name ?? "Imported user",
          String(u.email ?? "").toLowerCase(),
          u.password ?? "",
          orgId,
          u.createdAt ?? now7(),
          u.isActive === false ? 0 : 1,
          u.role === "admin" ? "admin" : "user",
          u.failedLoginAttempts ?? 0,
          u.lockedUntil ?? null,
          now7()
          // grandfathered: accounts predate verification
        );
      }
    });
    txn();
    fs7.renameSync(legacyPath, legacyPath + ".migrated");
    console.log(`[migrate] imported ${raw.length} legacy user(s) into org "default"`);
  } catch (err) {
    console.error("[migrate] legacy import skipped:", err.message);
  }
}

// server/infrastructure/db/migratePg.ts
init_pg();
init_config();
import fs8 from "fs";
import path7 from "path";
import crypto23 from "crypto";
import { fileURLToPath as fileURLToPath2 } from "url";
var MIGRATIONS_DIR3 = MIGRATIONS_DIR || path7.join(path7.dirname(fileURLToPath2(import.meta.url)), "migrations");
function now8() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function uid4() {
  return crypto23.randomUUID();
}
function normalizeSqlForPostgres(sql) {
  return sql.replace(/\bINTEGER\s+PRIMARY\s+KEY\s+AUTOINCREMENT\b/gi, "SERIAL PRIMARY KEY").replace(
    /\bINSERT\s+OR\s+IGNORE\s+INTO\b([\s\S]*?)(;|$)/gi,
    (_match, body, terminator) => {
      if (/\bON\s+CONFLICT\b/i.test(body)) {
        return `INSERT INTO${body}${terminator}`;
      }
      return `INSERT INTO${body} ON CONFLICT DO NOTHING${terminator}`;
    }
  );
}
async function migratePg(poolInstance) {
  const pool2 = poolInstance ?? getPgPool();
  const client2 = await pool2.connect();
  const MIGRATION_LOCK_KEY = 400012026;
  let lockAcquired = false;
  try {
    try {
      await client2.query("SELECT pg_advisory_lock($1)", [MIGRATION_LOCK_KEY]);
      lockAcquired = true;
    } catch {
    }
    await client2.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TEXT NOT NULL
      )
    `);
    const appliedRes = await client2.query(
      "SELECT version FROM schema_migrations"
    );
    const applied = new Set(appliedRes.rows.map((r) => r.version));
    const files = fs8.readdirSync(MIGRATIONS_DIR3).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files) {
      const version = path7.basename(file, ".sql");
      if (applied.has(version)) continue;
      const rawSql = fs8.readFileSync(path7.join(MIGRATIONS_DIR3, file), "utf-8");
      const sql = normalizeSqlForPostgres(rawSql);
      await client2.query("BEGIN");
      try {
        await client2.query(sql);
        await client2.query(
          "INSERT INTO schema_migrations (version, applied_at) VALUES ($1, $2)",
          [version, now8()]
        );
        await client2.query("COMMIT");
        console.log(`[migrate-pg] applied ${version}`);
      } catch (err) {
        await client2.query("ROLLBACK");
        throw err;
      }
    }
    await ensureDefaultOrgPg(client2);
    await backfillMembershipsPg(client2);
  } finally {
    if (lockAcquired) {
      await client2.query("SELECT pg_advisory_unlock($1)", [MIGRATION_LOCK_KEY]).catch(() => void 0);
    }
    client2.release();
  }
}
async function ensureDefaultOrgPg(client2) {
  const existing = await client2.query(
    "SELECT id FROM organizations WHERE slug = $1",
    ["default"]
  );
  if (existing.rows[0]) return existing.rows[0].id;
  const id = uid4();
  const timestamp = now8();
  await client2.query(
    "INSERT INTO organizations (id, name, slug, plan, status, created_at) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT(id) DO NOTHING",
    [id, "Default workspace", "default", "free", "active", timestamp]
  );
  await client2.query(
    `INSERT INTO subscriptions (org_id, plan, status, provider, provider_ref, current_period_end, created_at, updated_at)
     VALUES ($1, 'free', 'active', 'manual', NULL, NULL, $2, $3)
     ON CONFLICT(org_id) DO NOTHING`,
    [id, timestamp, timestamp]
  );
  return id;
}
async function backfillMembershipsPg(client2) {
  const hasTable = await client2.query(
    `SELECT EXISTS (
       SELECT FROM information_schema.tables 
       WHERE table_schema = 'public' AND table_name = 'memberships'
     )`
  );
  if (hasTable.rows[0]?.exists) {
    const unlinked = await client2.query(
      `SELECT u.id, u.org_id, u.role, u.created_at
       FROM users u
       LEFT JOIN memberships m ON u.id = m.user_id AND u.org_id = m.org_id
       WHERE m.id IS NULL`
    );
    for (const u of unlinked.rows) {
      await client2.query(
        `INSERT INTO memberships (id, user_id, org_id, role, created_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT(user_id, org_id) DO NOTHING`,
        [uid4(), u.id, u.org_id, u.role || "user", u.created_at || now8()]
      );
    }
  }
}

// server/vercel-handler.ts
var bootPromise = null;
async function seedDemoWorkspaceIfNeeded() {
  const demoSlug = "acme-demo";
  const existingOrg = db.prepare("SELECT id FROM organizations WHERE slug = ?").get(demoSlug);
  if (existingOrg) return;
  const now9 = (/* @__PURE__ */ new Date()).toISOString();
  const orgId = crypto24.randomUUID();
  db.prepare(
    "INSERT INTO organizations (id, name, slug, plan, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(orgId, "Acme Demo Workspace", demoSlug, "pro", now9);
  db.prepare(
    "INSERT OR IGNORE INTO subscriptions (org_id, plan, status, provider, seats, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(orgId, "pro", "active", "manual", 10, now9, now9);
  const demoUsers = [
    { name: "Demo Admin", email: "admin@demo.local", pass: "Admin1234!", role: "admin" },
    { name: "Demo Member", email: "member@demo.local", pass: "Member1234!", role: "user" }
  ];
  for (const u of demoUsers) {
    const userId = crypto24.randomUUID();
    const hash = await bcrypt2.hash(u.pass, BCRYPT_ROUNDS);
    db.prepare(
      `INSERT INTO users (id, org_id, name, email, password, role, is_active, email_verified_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
    ).run(userId, orgId, u.name, u.email, hash, u.role, now9, now9);
    db.prepare(
      "INSERT INTO memberships (id, user_id, org_id, role, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(crypto24.randomUUID(), userId, orgId, u.role, now9);
  }
}
async function ensureBooted() {
  if (!bootPromise) {
    bootPromise = (async () => {
      if (DATABASE_URL) {
        await migratePg();
      } else {
        migrate();
        await seedDemoWorkspaceIfNeeded();
      }
    })();
  }
  await bootPromise;
}
async function handler(req, res) {
  await ensureBooted();
  if (req.body !== void 0 && !Buffer.isBuffer(req.body) && !req._body) {
    req._body = true;
  }
  return app(req, res);
}
export {
  handler as default
};
