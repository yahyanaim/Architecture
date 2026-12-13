import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './api/middleware/errorHandler';
import { requestId } from './api/middleware/requestId';
import { metricsMiddleware, getMetricsSnapshot, formatPrometheusMetrics, logger } from './infrastructure/observability';
import { authenticate } from './api/middleware/authenticate';
import { createRequireActiveUser } from './api/middleware/requireActiveUser';
import { authorizeAdmin } from './api/middleware/authorize';
import { userRepository, jobQueue, cache } from './infrastructure/repositories/SharedUserRepository';
import { getPgPoolStats } from './infrastructure/pg';
import { getCircuitBreakerSnapshots } from './infrastructure/resilience/CircuitBreaker';
import { CORS_ORIGINS, TRUST_PROXY, IS_PROD, IS_VERCEL, DATA_DIR, DATABASE_URL, LEGACY_API_SUNSET, REDIS_URL, PROXY_HEADERS_SEEN, JSON_BODY_LIMIT } from './config/index';

import { swaggerSpec } from './config/swagger';
import swaggerUi from 'swagger-ui-express';
import { RedisStore } from 'rate-limit-redis';
import { getRedisClient } from './infrastructure/redis';
import { userRoutes } from './api/routes/userRoutes';
import { authRoutes } from './api/routes/authRoutes';
import { profileRoutes } from './api/routes/profileRoutes';
import { billingRoutes, billingWebhook } from './api/routes/billingRoutes';
import workspaceRoutes from './api/routes/workspaceRoutes';
import { apiKeyRoutes } from './api/routes/apiKeyRoutes';
import { auditLogRoutes } from './api/routes/auditLogRoutes';
import { adminJobRoutes } from './api/routes/adminJobRoutes';
import { webhookRoutes } from './api/routes/webhookRoutes';
import { meRoutes } from './api/routes/meRoutes';
import { idempotency } from './api/middleware/idempotency';
import { csrfProtection } from './api/middleware/csrf';
import { db } from './infrastructure/database';
import { createSeoDiscoveryRouter, createSeoSpaFallbackHandler } from './infrastructure/seo/seoMiddleware';

// ============================================================================
// Express composition root. Middleware ORDER is the request lifecycle — each
// stage runs top-to-bottom before the route handler, then `errorHandler`
// catches anything passed to `next(err)`:
//   1. trust proxy  -> correct `req.ip` behind a reverse proxy (rate limits)
//   2. rate limit   -> cheap rejection of abusive traffic before parsing cost
//   3. json/cookies -> parse the request into usable data
//   4. requestId    -> trace id for logs/audit across layers
//   5. cors/helmet  -> cross-origin policy + security headers
//   6. logging      -> morgan access log (after security, before routes)
//   7. routes       -> authenticate -> requireActiveUser -> authorize -> handler
//   8. errorHandler -> single funnel for all domain exceptions
// ============================================================================

const app = express();

// Behind a PaaS/reverse proxy, `req.ip` comes from `X-Forwarded-For` and must
// be explicitly trusted — otherwise per-IP rate limits key on the proxy IP.
// Configurable via `TRUST_PROXY` ('1' = one proxy, '0' = direct).
app.set('trust proxy', TRUST_PROXY === '0' ? 0 : 1);

// Startup line: [config] trust proxy=X redis=Y
const redisStatus = REDIS_URL ? 'enabled' : 'none';
logger.info(`[config] trust proxy=${TRUST_PROXY} redis=${redisStatus}`);

// At boot log loud warning if TRUST_PROXY=1 but no proxy headers seen OR if IS_PROD and TRUST_PROXY=0
if (IS_PROD && TRUST_PROXY === '0') {
  logger.warn('[config] WARNING: IS_PROD is true but TRUST_PROXY=0. Reverse proxy headers will be ignored, causing all clients to share the proxy IP.');
}

if (TRUST_PROXY === '1' && !PROXY_HEADERS_SEEN) {
  logger.warn('[config] WARNING: TRUST_PROXY=1 but no proxy headers seen. Client IP detection requires reverse proxy (X-Forwarded-For) in front of the application.');
}

// Runtime check: warn on first request if TRUST_PROXY=1 but no proxy header seen
let warnedNoProxyHeader = false;
app.use((req, _res, next) => {
  if (TRUST_PROXY !== '0' && !warnedNoProxyHeader && !req.headers['x-forwarded-for']) {
    warnedNoProxyHeader = true;
    logger.warn('[config] WARNING: TRUST_PROXY=1 but no proxy headers (X-Forwarded-For) seen on incoming request.');
  }
  next();
});

const redisClient = getRedisClient();

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  validate: { xForwardedForHeader: false },
  handler: (_req, res) => {
    res.setHeader('Retry-After', String(15 * 60));
    res.status(429).json({ message: 'Too many requests from this IP, please try again after 15 minutes' });
  },
  store: redisClient
    ? new RedisStore({
        sendCommand: (...args: string[]) => redisClient.call(args[0] || '', ...args.slice(1)) as any,
        prefix: 'rl:api:',
      })
    : undefined,
});

// Stripe webhook FIRST (before global apiLimiter and express.json):
// signature verification needs RAW body bytes and Stripe retries must not be IP-throttled.
app.use('/api/billing/webhook', express.raw({ type: 'application/json' }), billingWebhook);
app.use('/api/v1/billing/webhook', express.raw({ type: 'application/json' }), billingWebhook);

app.use('/api', apiLimiter);
app.use('/api', (_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});

app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());
app.use(csrfProtection);
app.use(requestId);
// Request metrics (counts/latency per route) feed GET /api/metrics below.
app.use(metricsMiddleware);

// `CORS_ORIGINS` is a parsed array (see `server/config`), so multi-origin
// deployments from `CORS_ORIGIN=a.com,b.com` actually match each entry.
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));

app.use(
  helmet({
    contentSecurityPolicy: IS_PROD
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
            imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
            connectSrc: ["'self'", 'https:'],
            frameSrc: ["'self'"],
            frameAncestors: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
          },
        }
      : false,
  })
);

app.use(morgan(IS_PROD ? 'combined' : 'dev'));

if (!IS_PROD) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// ----------------------------------------------------------------------------
// V1 Router composition: Standardized API root with Idempotency middleware
// ----------------------------------------------------------------------------
const v1Router = express.Router();
v1Router.use(idempotency);

v1Router.use('/auth', authRoutes);
v1Router.use('/users', userRoutes);
v1Router.use('/profile', profileRoutes);
v1Router.use('/me', meRoutes);
v1Router.use('/billing', billingRoutes);
v1Router.use('/workspaces', workspaceRoutes);
v1Router.use('/api-keys', apiKeyRoutes);
v1Router.use('/admin/audit-logs', auditLogRoutes);
v1Router.use('/admin/jobs', adminJobRoutes);
v1Router.use('/webhooks', webhookRoutes);

let draining = false;
export function setDraining(value: boolean): void {
  draining = value;
}

// Cloud Health Probes (Kubernetes / ECS / Cloud Run)
const liveHealthHandler = (_req: express.Request, res: express.Response) => {
  res.status(200).json({
    status: 'alive',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

const readyHealthHandler = async (_req: express.Request, res: express.Response) => {
  if (draining) {
    res.status(503).json({
      status: 'draining',
      timestamp: new Date().toISOString(),
    });
    return;
  }
  try {
    const start = Date.now();
    if (DATABASE_URL) {
      const { getPgPool } = await import('./infrastructure/pg');
      await getPgPool().query('SELECT 1');
    } else {
      if (!db.open) {
        throw new Error('Database connection is closed');
      }
      db.prepare('SELECT 1').get();
    }
    const dbLatencyMs = Date.now() - start;

    const memory = process.memoryUsage();
    let queueStats: Awaited<ReturnType<typeof jobQueue.getStats>> | undefined;
    try {
      queueStats = await jobQueue.getStats();
    } catch {
      queueStats = undefined;
    }
    res.status(200).json({
      status: 'ready',
      uptime: process.uptime(),
      checks: {
        database: 'healthy',
        dbLatencyMs,
        ...(DATABASE_URL ? { pgPool: getPgPoolStats() } : {}),
        ...(queueStats ? { queue: queueStats } : {}),
        memory: {
          heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
          rssMb: Math.round(memory.rss / 1024 / 1024),
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    logger.error('[health] readiness check failed', { error: err?.message });
    res.status(503).json({
      status: 'unhealthy',
      error: IS_PROD ? 'Service dependency unavailable' : err.message,
      timestamp: new Date().toISOString(),
    });
  }
};

const okHealthHandler = (_req: express.Request, res: express.Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
};

v1Router.get('/health/live', liveHealthHandler);
v1Router.get('/health/ready', readyHealthHandler);
v1Router.get('/health', okHealthHandler);

// Ops metrics (route counts/errors/p50/p95/p99 + saturation: pgPool, queue, circuits, cache).
// Supports both JSON (default) and Prometheus exposition (`?format=prometheus` or `Accept: text/plain`).
const requireActiveUserOps = createRequireActiveUser(userRepository);
v1Router.get('/metrics', authenticate, requireActiveUserOps, authorizeAdmin, async (req, res) => {
  const metrics = await getMetricsSnapshot();
  const queueStats = await Promise.resolve(jobQueue.getStats()).catch(() => undefined);
  const pgPool = getPgPoolStats();
  const cacheStats = cache.getStats();
  const circuitBreakers = getCircuitBreakerSnapshots();

  const wantsProm =
    req.query.format === 'prometheus' ||
    (typeof req.headers.accept === 'string' && req.headers.accept.includes('text/plain'));
  if (wantsProm) {
    res.setHeader('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    res.send(formatPrometheusMetrics(metrics, { pgPool, queue: queueStats, cache: cacheStats }));
    return;
  }

  res.json({
    metrics,
    saturation: {
      pgPool,
      queue: queueStats,
      cache: cacheStats,
      circuitBreakers,
    },
    at: new Date().toISOString(),
  });
});

// Primary mount: /api/v1
app.use('/api/v1', v1Router);

// Legacy shim: Keep /api with Deprecation and Sunset headers for 1 release
logger.warn(`[legacy-api] /api is deprecated and scheduled for sunset on ${LEGACY_API_SUNSET}. Migrate callers to /api/v1.`);

const legacyApiShim: express.RequestHandler = (_req, res, next) => {
  res.setHeader('Deprecation', 'true');
  res.setHeader('Sunset', LEGACY_API_SUNSET);
  res.setHeader('Warning', '299 - "This API endpoint is deprecated. Please migrate to /api/v1."');
  next();
};

app.use('/api', legacyApiShim, v1Router);

// Explicit JSON 404 for unmatched API endpoints (never fall through to HTML SPA or Express default HTML)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'API endpoint not found' });
});

// Local uploads static serving (dev/test LocalStorage — authenticated + hardened against stored XSS)
const uploadsDir = path.resolve(DATA_DIR || path.resolve(process.cwd(), 'data'), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use(
  '/uploads',
  authenticate,
  requireActiveUserOps,
  (req, res, next) => {
    // Enforce workspace isolation when files are stored under /uploads/orgs/:orgId/*
    const authedUser = (req as express.Request & { user?: { orgId?: string } }).user;
    const orgMatch = /^\/orgs\/([^/]+)\//.exec(req.path);
    if (orgMatch && authedUser?.orgId && orgMatch[1] !== authedUser.orgId) {
      res.status(403).json({ error: 'Forbidden', message: 'Cannot access files belonging to another workspace' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'attachment');
    next();
  },
  express.static(uploadsDir, { dotfiles: 'deny' })
);

// Interactive Archify diagrams & self-hosted fonts (served statically in both dev & prod)
const publicDiagramsDir = path.resolve(process.cwd(), 'public', 'diagrams');
if (fs.existsSync(publicDiagramsDir)) {
  app.use(
    '/diagrams',
    (_req, res, next) => {
      if (IS_PROD) {
        // Scoped CSP for self-contained Archify v3.3.2 interactive SVG viewer HTML files only
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; frame-ancestors 'self'; object-src 'none'"
        );
      }
      next();
    },
    express.static(publicDiagramsDir)
  );
}
const publicFontsDir = path.resolve(process.cwd(), 'public', 'fonts');
if (fs.existsSync(publicFontsDir)) {
  app.use('/fonts', express.static(publicFontsDir, { maxAge: '30d' }));
}
// Unified documentation redirect: keep /docs as the single source of truth
app.get(['/documentation', '/documentation/*'], (_req, res) => {
  res.redirect(302, '/docs');
});

// Search & AI crawler discovery endpoints (/robots.txt, /sitemap.xml, /llms.txt)
app.use(createSeoDiscoveryRouter());

// PRODUCTION LIFECYCLE: `npm run build` emits the Vite SPA into `dist/`.
// Serve static assets (`index: false`) and inject route-specific SEO metadata,
// canonical links, JSON-LD, and `X-Robots-Tag` headers on HTML routes.
// Development skips this — `server.ts` mounts Vite middleware instead.
if (IS_PROD && !IS_VERCEL) {
  const distDir = path.resolve(process.cwd(), 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (fs.existsSync(distDir) && fs.existsSync(indexHtmlPath)) {
    app.use(express.static(distDir, { index: false }));
    app.get(/^(?!\/api\/).*/, createSeoSpaFallbackHandler(indexHtmlPath));
  }
}

app.use(errorHandler);

export { app };
