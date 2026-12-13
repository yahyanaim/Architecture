# Architecture Document

**Project:** Clean Architecture SaaS Starter
**Tech Stack:** React 19 (Liquid Glass UI), Express 4, TypeScript (Strict), Vite, Tailwind CSS v4, Shadcn UI, TanStack Query, Zod, SQLite (better-sqlite3) / PostgreSQL (`pg`), Redis (`ioredis`), Vitest, Archify 3.3
**Architecture Pattern:** Clean Architecture + Hexagonal (Ports and Adapters), shared-schema multi-tenancy with multi-workspace memberships

> Last verified: **50 test suites / 310 tests passing** (`1` skipped, including `architecture-guard.test.ts`, `tenancy-guard.test.ts`, `security-audit-regression.test.ts`, `seo.test.ts`, `openapi-drift.test.ts`, and `system-design-resilience.test.ts`), `npm run lint` clean, `npm run doctor` clean, `npm run build` clean, and live `db:backup` / `db:restore-drill` verified. If code and this doc disagree, the code wins — then fix the doc.

---

## Interactive Architecture Diagrams (Archify 3.3)

All architecture diagrams are authored as JSON IR files in `documentation/diagrams/source/*.json` and compiled into self-contained interactive HTML/SVG viewers in `public/diagrams/*.html` (also mirrored in `documentation/diagrams/` and embedded in the unified `/docs` documentation):

| Diagram | Source IR | Interactive Viewer |
|---|---|---|
| Clean Architecture Layers & Hexagonal DI | `documentation/diagrams/source/clean-architecture-layers.json` | `/diagrams/clean-architecture-layers.html` |
| Request & Security Middleware Pipeline | `documentation/diagrams/source/request-security-pipeline.json` | `/diagrams/request-security-pipeline.html` |
| Auth, 2FA, OAuth & Passkeys Sequence | `documentation/diagrams/source/auth-session-flows.json` | `/diagrams/auth-session-flows.html` |
| Multi-Tenant Data Model & 15 Migrations | `documentation/diagrams/source/multi-tenant-data-model.json` | `/diagrams/multi-tenant-data-model.html` |
| Transactional Outbox, Queue & SSRF Webhooks | `documentation/diagrams/source/async-outbox-webhooks-queue.json` | `/diagrams/async-outbox-webhooks-queue.html` |
| Stripe Billing, Seats & Dunning Lifecycle | `documentation/diagrams/source/billing-dunning-lifecycle.json` | `/diagrams/billing-dunning-lifecycle.html` |

---

## Directory Structure

```
project-root/
├── server.ts                        # Process entry: migrate() -> worker/outbox -> Vite/static -> listen
├── server/
│   ├── app.ts                       # Express composition root (middleware order = lifecycle)
│   ├── config/index.ts              # ONLY place reading process.env (JWT, CORS, TTLs, URLs, Redis, Stripe)
│   ├── api/
│   │   ├── controllers/             # AuthController, UserController, ProfileController, BillingController,
│   │   │                            # WorkspaceController, ApiKeyController, WebhookController,
│   │   │                            # PasskeyController, AuditLogController
│   │   ├── dtos/                    # Zod schemas (AuthDTO, UserDTO, ProfileDTO, ApiKeyDTO, WebhookDTO)
│   │   ├── middleware/              # authenticate, requireActiveUser, resolveTenant,
│   │   │                            # authorizeAdmin, requirePlan, requireVerified,
│   │   │                            # csrf, idempotency, loginAccountLimiter, errorHandler, requestId
│   │   └── routes/                  # authRoutes, userRoutes, profileRoutes, billingRoutes,
│   │                                # workspaceRoutes, apiKeyRoutes, webhookRoutes, passkeyRoutes,
│   │                                # auditRoutes, adminJobRoutes (tenant-scoped DLQ inspection & replay)
│   ├── domain/
│   │   ├── entities/                # User, Organization, Subscription, OutboxEvent (rules, no I/O)
│   │   ├── interfaces/              # PORTS: IUnitOfWork, ICache, IJobQueue, IOutboxRepository,
│   │   │                            # IIdempotencyStore, IUserRepository, ITenant, IPasswordHasher,
│   │   │                            # ITokenService, IWebhookRepository, IApiKeyRepository, IPasskeyRepository
│   │   ├── exceptions/              # AppError, BusinessException, ValidationException, NotFoundException
│   │   └── services/                # AuthService, UserService, ProfileService, BillingService,
│   │                                # OAuthService, PasskeyService, WorkspaceService, ApiKeyService
│   └── infrastructure/
│       ├── database.ts              # better-sqlite3 handle (WAL, FK, busy_timeout; :memory: in tests)
│       ├── pg.ts                    # Hardened pg.Pool (bounds/timeouts/AsyncLocalStorage tx + DB spans)
│       ├── db/unitOfWork.ts         # SqliteUnitOfWork & PgUnitOfWork (ACID, SAVEPOINT, deadlock retry)
│       ├── db/migrate.ts            # Idempotent SQLite runner + legacy users.json import
│       ├── db/migratePg.ts          # Idempotent PostgreSQL runner with pg_advisory_lock
│       ├── db/migrations/           # 001_init.sql .. 016_resilience_and_outbox.sql (15 portable SQL files)
│       ├── repositories/            # Sqlite* adapters, SharedUserRepository (singletons),
│       │                            # InMemory* (tests), Pg* adapters (Postgres)
│       ├── resilience/              # CircuitBreaker (closed/open/half-open) & bounded Semaphore
│       ├── cache.ts                 # InMemoryCache (LRU) & RedisCache (SCAN prefix invalidation + singleflight)
│       ├── security/                # TotpService (6-digit ASCII + 80-bit recovery), ssrfGuard (DNS/IP blocklist)
│       ├── oauth/                   # OAuthProviderClient (Google & GitHub with CircuitBreaker + timeout)
│       ├── webhooks/                # WebhookDispatcher (HMAC-SHA256 + SSRF guard + dedup + CircuitBreaker)
│       ├── outbox/                  # OutboxRelay (jittered backoff, zombie reclamation, trace propagation)
│       ├── storage.ts               # LocalStorage (strict path.resolve containment) & S3Storage
│       ├── audit.ts                 # SQLite/Postgres + file audit logging with stdout PII redaction
│       ├── mailer.ts                # Mailer port + async LogMailer (data/outbox/) + SMTP/Resend (CircuitBreaker)
│       ├── queue.ts                 # SQLite JobQueue (backpressure, Semaphore, deadlines, DLQ replay)
│       ├── pgQueue.ts               # PostgreSQL PgJobQueue (FOR UPDATE SKIP LOCKED, backpressure, DLQ replay)
│       ├── redis.ts                 # Shared ioredis client for rate limiters, metrics & cache
│       ├── telemetry.ts             # W3C traceparent (32-hex traceId / 16-hex spanId), sampling & OTLP export
│       └── observability.ts         # JSON logger, p50/p95/p99 latency percentiles, Prometheus & Sentry/webhook
├── src/
│   ├── router.tsx                   # Real routes + guards (/login, /billing, /workspaces, /api-keys, /docs, /invite, …)
│   ├── components/                  # MainApp, Header, Footer, Forbidden403, ui/* (Liquid Glass design system)
│   ├── features/                    # auth/, users/, profile/, billing/, workspaces/, api-keys/, admin-audit/, docs/
│   ├── lib/                         # axios (+upgrade & 401 refresh interceptors), react-query, errors, utils
│   └── main.tsx / App.tsx           # ThemeProvider -> AuthProvider -> RouterProvider
├── documentation/                   # Archify diagrams/ & source/ JSON IR
├── public/                          # Served static assets (/diagrams/*.html)
├── data/                            # RUNTIME, gitignored: app.db, outbox/, audit.log
└── docs: ARCHITECTURE.md (this), CODE_REVIEW.md, AUDIT.md, FRONTEND_AUDIT.md, SAAS_KICKOFF.md, SAAS_SCENARIO.md, BILLING.md, JOBS_MESSAGING.md, USAGE.md
```

---

## Layer Architecture

```
┌─────────────────────────────────────────────────┐
│  React SPA (Vite + Query + Axios, cookies)      │
└──────────────────┬──────────────────────────────┘
                   │ HTTP + httpOnly cookies
                   ▼
┌─────────────────────────────────────────────────┐
│  Express API Layer                              │
│  DTOs (Zod) -> middleware chain -> Controllers  │
│  Chain: authenticate -> requireActiveUser ->    │
│         resolveTenant -> authorize/plan gates   │
└──────────────────┬──────────────────────────────┘
                   │ calls (constructor-injected)
                   ▼
┌─────────────────────────────────────────────────┐
│  Domain Services (Auth, User, Profile, Billing, │
│  OAuth, Passkey, Workspace, ApiKey)             │
│  Business rules + lifecycle. Imports PORTS only │
└──────────────────┬──────────────────────────────┘
                   │ uses
                   ▼
┌─────────────────────────────────────────────────┐
│  Ports (IUserRepository, org/sub/token ports,   │
│  Mailer, Storage, Webhook, ApiKey, Passkey)     │
│  implemented by Infrastructure                  │
└──────────────────┬──────────────────────────────┘
                   │ adapters
                   ▼
┌─────────────────────────────────────────────────┐
│  Infrastructure (SQLite/Postgres, Redis, queue, │
│  outbox, webhooks, ssrfGuard, audit, metrics).  │
│  Wired in ONE place:                            │
│  SharedUserRepository + server.ts + app.ts      │
└─────────────────────────────────────────────────┘
```

**Dependency rule:** `API -> Domain -> Ports <- Infrastructure`. Domain files import only domain types. `process.env` is read only in `server/config` (and `server.ts` via that module).

---

## Multi-Tenancy (shared schema & multi-workspaces)

- Identity (email) is **global** so login needs no tenant hint; data access is **org-scoped** (`findAllByOrg`, `findByEmailAndOrg`).
- Users have a primary `orgId` and can belong to multiple workspaces via `memberships(user_id, org_id, role)`.
- Registration bootstraps a personal org + `free/trialing` subscription row. Invites join the inviter's org.
- `resolveTenant` binds `req.tenant` from the DB-hydrated account and verifies `X-Organization-Id` / `active_org_id` against live memberships (never trusting JWT claims or client headers blindly); `GET /api/v1/auth/me` also runs `resolveTenant` so the active workspace role stays synchronized.
- Cross-tenant safeguard: `UserService.toggleUserStatus` blocks global deactivation when the target user belongs to multiple workspaces (preventing one workspace admin from locking out a user across other organizations).
- Rule for new features: **every tenant table gets `org_id`, every query scopes by it, tenant comes from `req.tenant`, never from client input.**

## Session Lifecycle, 2FA, OAuth & Passkeys

- Login/register/accept-invite mint a pair: short-lived access JWT (`ACCESS_TOKEN_TTL`, default `15m`, `access` cookie) + opaque refresh token (default 30d, stored **hashed**, `refresh` cookie).
- `POST /api/v1/auth/refresh` rotates with an in-flight guard (`activeRefreshes`): old row revoked + linked to replacement. Replaying a rotated token = theft signal -> **whole chain revoked**.
- Password reset / password change revokes all refresh sessions. Access JWTs are stateless and live ≤ TTL (accepted tradeoff, documented in code).
- Account states enforced at two levels: issuance (`AuthService`: active? locked?) and per-request (`requireActiveUser`: exists? active?).
- **2FA / TOTP (`/api/v1/auth/2fa/*`)**: strict `/^\d{6}$/` ASCII check, timing-safe comparison, 80-bit recovery codes, single-use `mfaToken` tracking, failed-attempt lockout in `verify2Fa`, and full frontend Login challenge + Profile Settings management UI.
- **OAuth 2.0 / OIDC (Google & GitHub)**: fail-closed `crypto.timingSafeEqual` `oauth_state` CSRF check; GitHub always verifies email via `/user/emails` (`verified === true`); MFA redirect delivers `mfa_token` in a short-lived `httpOnly` cookie (never URL query params); new `oauth_accounts` linking is deferred until after 2FA verification.
- **FIDO2 / WebAuthn Passkeys**: server-side single-use TTL `challengeStore` (blocks replay of synced passkeys with `signCount = 0`), account lockout check, and `req.body.email ?? req.query.email` support.

## Request Lifecycle (middleware order in `app.ts`)

```
trust proxy (validated at boot) -> Stripe raw-body webhook (before apiLimiter & express.json)
  -> rate limit (/api, RedisStore when REDIS_URL set) -> json/cookies -> requestId -> metrics
  -> cors -> helmet -> morgan -> CSRF double-submit (exact pathname allowlist + timingSafeEqual)
  -> scoped idempotency (userId + orgId + key + in-flight 409 lock) -> swagger (dev only)
  -> legacy API sunset shim -> static /diagrams & /documentation & hardened /uploads
  -> routes -> JSON 404 (/api/*) -> errorHandler
Route chain: authenticate (401) -> requireActiveUser (401/403)
  -> resolveTenant -> authorizeAdmin (403) / requirePlan (403+upgrade_required)
  -> controller -> service -> port -> adapter
```

## Routes

### Auth (`/api/v1/auth` + legacy `/api/auth`)
| Method | Path | Guards | Notes |
|--------|------|--------|-------|
| POST | /register | 3/hour per IP (Redis-backed) | Creates user + org + sub; sets session; enqueues verify email |
| POST | /login | 5/15m per IP + 10/15m per account | Lockout-aware; returns `mfaRequired` if 2FA enabled; sets session |
| POST | /refresh | — | Rotates pair with in-flight guard; reuse theft detection |
| POST | /logout | — | Revokes refresh; clears cookies |
| GET | /me | auth + active + tenant | Liveness-checked profile with active workspace role |
| POST | /verify-request | ip limiter | Always 200 (no enumeration) |
| GET | /verify?token= | — | Single-use, 24h |
| POST | /password-reset-request | ip limiter | Always 200 |
| POST | /password-reset | ip limiter | Kills all sessions |
| POST | /invite-accept | ip limiter | Sets password, verifies, auto-login |
| POST | /2fa/setup · /2fa/enable · /2fa/verify · /2fa/disable | auth (verify uses mfaToken/cookie) | TOTP secret/QR, 80-bit recovery codes, single-use MFA token |
| GET | /oauth/:provider · /oauth/:provider/callback | fail-closed CSRF state | Google & GitHub OAuth 2.0 + `httpOnly` MFA handoff |
| POST | /passkey/register/* · /passkey/login/* | server-side single-use challenge | FIDO2 / WebAuthn passkeys |

### Users (`/api/v1/users`, all: auth + active + tenant + **admin**)
| Method | Path | Notes |
|--------|------|-------|
| POST | / | Invite into caller's org; emails single-use 7d link |
| GET | / | Tenant-scoped list (PII: admin-only) |
| PATCH | /:id/status | Toggle active (blocks global deactivation of multi-workspace users) |
| DELETE | /:id | Deletes user (refresh rows cascade) |

### Workspaces, API Keys, Webhooks & Audit (`/api/v1/*`)
- **Workspaces (`/api/v1/workspaces`)**: list/create workspaces, switch active workspace (`active_org_id` cookie + `X-Organization-Id` header), manage members.
- **API Keys (`/api/v1/api-keys`, admin-only)**: Zod-validated creation (`CreateApiKeySchema`), `sk_live_` prefix shown once, SHA-256 hashed at rest, list & revoke.
- **Webhooks (`/api/v1/webhooks`, admin-only)**: CRUD + test ping protected by `ssrfGuard.ts` + `redirect: 'error'`, signing secrets masked on GET (returned once at creation), secrets resolved at delivery time (never stored in `jobs` payload), HMAC-SHA256 signed delivery via Outbox + Queue.
- **Admin Audit Logs & DLQ (`/api/v1/admin/audit-logs`, `/api/v1/admin/jobs/*`, admin-only)**: paginated audit log query + tenant-scoped Dead-Letter Queue inspection (`GET /api/v1/admin/jobs/dead`) and rate-limited replay (`POST /api/v1/admin/jobs/:id/replay`).

### Profile & GDPR (`/api/v1/profile`, `/api/v1/me`, all: auth + active + tenant)
- `GET /profile` read · `PUT /profile` update name/email · `PUT /profile/password` change (revokes others, re-mints caller) · `DELETE /profile` delete own account (clears cookies).
- `GET /me/export` & `DELETE /me/purge`: GDPR data portability & right-to-erasure across SQLite and PostgreSQL (anonymizes audit trail PII and schedules 30-day hard purge).

### Billing / Ops
- `GET /api/v1/billing/subscription` (tenant's row incl. `access`, `graceUntil`, `hasPaymentMethod`) · `POST /api/v1/billing/checkout` (admin-only, Redis-limited Stripe Checkout Session, 501 when unconfigured) · `POST /api/v1/billing/seats` (admin-only; free-tier seat escalation blocked when live Stripe is enabled) · `POST /api/v1/billing/portal` (admin-only) · `GET /api/v1/billing/invoices` (admin-only) · `POST /api/v1/billing/usage` (admin-only) · `POST /api/v1/billing/webhook` (mounted before `apiLimiter`, raw-body HMAC, idempotent ledger, handles checkout/sync/cancel/payment_failed/succeeded + Day 0/3/7 dunning emails) · `GET /api/v1/metrics` (admin-only counters; Redis-distributed when `REDIS_URL` is configured) · `GET /api/v1/health` & `/api/v1/health/live` (open, sanitized 503 in prod).

## Data, Resilience & Background Flows

- **Migrations** (`001_init.sql`–`016_resilience_and_outbox.sql`, 15 files) run at boot before listen (`migrate()` for SQLite; `migratePg()` with `pg_advisory_lock` for PostgreSQL), ledgered in `schema_migrations`. New change = new `NNN_*.sql`, portable SQL, never edit applied files.
- **ACID UnitOfWork & Connection Pool Hardening:** Multi-table mutations in `BillingService` and `UserService` execute inside `IUnitOfWork` (`SqliteUnitOfWork` with `BEGIN IMMEDIATE` + nested `SAVEPOINT`, or `PgUnitOfWork` with `AsyncLocalStorage<PoolClient>` + `SAVEPOINT` + jittered retry on `40P01`/`40001`/`SQLITE_BUSY`). `pg.Pool` enforces `PG_POOL_MAX`, `connectionTimeoutMillis`, `idleTimeoutMillis`, and `statement_timeout`.
- **Transactional Outbox & Dual-Engine Job Queue:** Domain services persist `outbox_events` atomically inside the same `UnitOfWork`; `OutboxRelay` dispatches them with jittered backoff, zombie lock reclamation (`locked_by`/`locked_at`), and W3C `traceId` propagation. `systemModule.ts` selects `PgJobQueue` (`FOR UPDATE SKIP LOCKED`) when `DATABASE_URL` is configured or SQLite `JobQueue` locally — both enforce global & per-org admission backpressure (`503`/`429`), bounded `Semaphore` worker concurrency, ownership-fenced completion, deadline expiration (`expires_at`), and tenant-scoped admin DLQ inspection/replay.
- **Circuit Breakers, Timeouts & Distributed Idempotency:** Outbound HTTP calls (Stripe with `Idempotency-Key`, OAuth providers, Resend/SMTP mailers, customer Webhooks with `(endpoint_id, event_id)` deduplication) are wrapped in `CircuitBreaker` + `AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS)`. `IIdempotencyStore` uses atomic `tryReserve()` / `release()` rows so concurrent retries across multiple server instances receive `409 Conflict`.
- **Tenant-Safe Cache-Aside (`ICache`):** `InMemoryCache` (LRU) or `RedisCache` (`SCAN` prefix invalidation) with singleflight promise coalescing to prevent cache stampedes and `tenantCacheKey(orgId, namespace, key)` isolation.
- **Observability, Tracing & Graceful Draining:** Valid W3C `traceparent` propagation (32-hex `traceId`, 16-hex `spanId`, `parentSpanId`, `OTEL_TRACE_SAMPLE_RATE`), `p50`/`p95`/`p99` route latency percentiles, Prometheus exposition (`GET /api/v1/metrics?format=prometheus`), Node HTTP server timeouts (`keepAliveTimeout`/`headersTimeout`/`requestTimeout`), and `setDraining(true)` returning `503` on `/api/v1/health/ready` during `SIGTERM` shutdown.
- **Disaster Recovery:** Verified online backups (`npm run db:backup`) and automated checksum + integrity restore drills (`npm run db:restore-drill`) documented in `DISASTER_RECOVERY.md`.
- **Audit:** `user.registered/verified/invited/invite_accepted/password_reset/deleted/account_deleted` and admin/security events persisted to SQLite/PostgreSQL + `data/audit.log` with PII redaction on stdout.

## Security Posture

httpOnly session cookies · bcrypt hashes (`BCRYPT_ROUNDS` 10–14, default 12) · first-user-admin bootstrap (no role input) · 5-fail/15-min lockout + IP (5/15m) + per-account login (10/15m per normalized email via `RedisStore` prefix `rl:login:`; in-memory Map fallback when `REDIS_URL` is unset) + Redis-backed auth/register/checkout limiters · double-submit CSRF with exact pathname allowlist & `timingSafeEqual` · verified `(userId, orgId)` scoped idempotency with in-flight 409 lock · SSRF DNS/IP blocklist + masked webhook secrets · fail-closed OAuth state + verified GitHub emails + `httpOnly` MFA handoff · server-side single-use WebAuthn challenges · strict ASCII 6-digit TOTP + 80-bit recovery codes · `LocalStorage` strict `path.resolve` containment + hardened `/uploads` headers (`nosniff`, `attachment`) · Helmet + CORS allowlist · `JWT_SECRET.trim().length >= 32` fail-closed in prod · runtime DB/outbox gitignored · Swagger dev-only (`!IS_PROD` in `server/app.ts`) · Legacy `/api` shim sunset headers (`LEGACY_API_SUNSET`) · Express `trust proxy` boot diagnostics · Intentionally shared `billingRepository` across org and subscription ports.

## Production image

`Dockerfile` (multi-stage): full install → `npm run build` (Vite SPA + esbuild server bundle, our code only) → prune dev deps → ship `node_modules` (prod-only, no tsx/vite) + `dist/` + `dist-server/` + `migrations/` + `package.json`. `HEALTHCHECK` targets `/api/v1/health/live`. Verified: boots, migrates, serves SPA at `/` and API at `/api/v1`. Mount `/data` (`DB_PATH`), set `JWT_SECRET`/`APP_URL`/`CORS_ORIGIN`. CI (`.github/workflows/ci.yml`) runs `lint` + `test` + `build` on push/PR.

## Testing

```
Test Files  50 passed (50) · Tests  310 passed | 1 skipped (311)
```
Includes `architecture-guard.test.ts`, `tenancy-guard.test.ts`, `security-audit-regression.test.ts` (C1–C6, H1, H4, M3), `openapi-drift.test.ts`, `seo.test.ts`, and `system-design-resilience.test.ts` (11 tests covering `UnitOfWork`, Outbox backoff/reclamation, distributed Idempotency, Backpressure & DLQ replay, `PgJobQueue` `FOR UPDATE SKIP LOCKED`, `CircuitBreaker`, `Semaphore`, Singleflight `ICache`, Draining probe, W3C `traceparent`, and Prometheus metrics). CI (`.github/workflows/ci.yml`) also runs a `postgres-redis-parity` job against live `postgres:16-alpine` and `redis:7-alpine` services.
Conventions: services tested against in-file doubles; adapters + queue against real isolated `:memory:` SQLite (`migrate(db)` in `beforeAll`); architecture tripwire `server/tenancy-guard.test.ts` (SQL org-scope + route-chain order, closed-by-default for new route files); no HTTP tests except health (rate limiters make HTTP auth tests flaky — test services instead).
