<div align="center">
  <img src="./public/favicon.png" alt="Clean Architecture Logo" width="96" height="96" />

  # Clean Architecture

  **Production-hardened, multi-tenant TypeScript SaaS Modular Monolith**  
  Strict DDD boundaries · Dual SQLite/PostgreSQL parity · Vaso Liquid Glass UI · Mechanical CI tripwires

  <p>
    <a href="https://architecture-topaz-gamma.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Live Demo" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" /></a>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" /></a>
    <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Node_%26_Express-ESM-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node & Express" /></a>
    <a href="./server/architecture-guard.test.ts"><img src="https://img.shields.io/badge/Tests-310_Passing_(50_Suites)-10B981?style=flat-square&logo=vitest&logoColor=white" alt="310 Passing Tests" /></a>
    <a href="https://github.com/huozhi/vaso"><img src="https://img.shields.io/badge/UI-Vaso_Liquid_Glass-0EA5E9?style=flat-square" alt="Vaso Liquid Glass UI" /></a>
  </p>

  <p>
    <a href="https://architecture-topaz-gamma.vercel.app"><strong>Live Demo</strong></a> ·
    <a href="https://architecture-topaz-gamma.vercel.app/docs"><strong>Interactive Docs (FR / AR)</strong></a> ·
    <a href="#quickstart"><strong>Quickstart</strong></a> ·
    <a href="#architecture"><strong>Architecture</strong></a> ·
    <a href="#cli--developer-tooling"><strong>CLI &amp; Codegen</strong></a> ·
    <a href="#ai-agent-workflow-claude-code"><strong>Claude Code Workflow</strong></a>
  </p>
</div>

---

## Why Clean Architecture?

Most SaaS starters force an unpleasant trade-off: either ship a tightly coupled prototype where database queries, Stripe SDKs, and `process.env` reads leak into UI routes, or drown in premature microservices before landing your first customer.

**Clean Architecture** gives solo founders, teams, and AI coding agents a **single deployable Modular Monolith** with strict inward dependency rules:

- **$0 Offline Local Dev, Cloud-Scale Production:** Boot instantly on local `SQLite (WAL)`, `LocalStorage`, and `LogMailer` with zero external API keys — then switch to `PostgreSQL`, `Redis`, `S3 / Cloudflare R2`, `Resend`, and `Stripe` via environment variables alone.
- **Pure Domain Core:** `server/domain/` has **zero** imports from Express, SQLite, `pg`, Redis, or `server/config/` — verified automatically on every test run by [`architecture-guard.test.ts`](./server/architecture-guard.test.ts).
- **Mechanical Tenant Isolation:** [`tenancy-guard.test.ts`](./server/tenancy-guard.test.ts) introspects every live table with an `org_id` column and fails CI if any repository query or route omits tenant scoping.
- **Optical Liquid Glass UI + Bilingual RTL Docs:** Built on React 19, Tailwind CSS v4, and [`vaso`](https://github.com/huozhi/vaso) optical refraction surfaces, paired with unified French & Arabic (`RTL`) documentation and **6 interactive Archify 3.3 architecture diagrams** at `/docs`.

---

## Architecture

Every dependency points **inward** toward the Domain Core. External frameworks, databases, queues, and third-party APIs implement Domain Ports and are wired in a single composition root (`server/infrastructure/modules/`).

```mermaid
flowchart LR
  UI["React 19 SPA<br/>Vaso Liquid Glass · TanStack Query"] -->|"HTTPS + HttpOnly Cookies + CSRF"| API["Express API (/api/v1)<br/>Zod DTOs · Rate Limit · Idempotency"]
  API -->|"Calls use cases"| DOM["Domain Core<br/>Entities · Services · Exceptions"]
  DOM -->|"Depends only on"| PORTS["Domain Ports<br/>15+ Pure Interfaces"]
  INF["Infrastructure Adapters<br/>SQLite ⇄ PostgreSQL · Redis · Outbox<br/>Job Queue · Stripe · S3 · Passkeys"] -.->|"Implements"| PORTS
  ROOT["Composition Root<br/>server/config + modules"] -.->|"Wires at boot"| INF
```

| Layer | Path | Responsibility | Forbidden Dependencies |
| :--- | :--- | :--- | :--- |
| **Domain Core** | [`server/domain/`](./server/domain) | Entities, business invariants, domain services, port interfaces | Express, SQLite/`pg`, Redis, SDKs, `process.env` |
| **API / Transport** | [`server/api/`](./server/api) | Versioned routes (`/api/v1`), controllers, Zod validation, auth/CSRF/RBAC middleware | Raw SQLite `db` or `pgExecutor` queries |
| **Infrastructure** | [`server/infrastructure/`](./server/infrastructure) | Dual `Sqlite*` & `Pg*` repositories, Outbox relay, job worker, storage, mailer, DI wiring | UI / client code |
| **Configuration** | [`server/config/`](./server/config) | **Only** module permitted to read `process.env`; fail-closed secret validation in production | Business logic |
| **Feature SPA** | [`src/features/`](./src/features) | Feature-sliced React 19 views (`auth`, `workspaces`, `billing`, `api-keys`, `profile`, `docs`) | Cross-feature internal imports (use `index.ts` barrels) |

---

## Capabilities Matrix

| Domain | Included Out of the Box |
| :--- | :--- |
| **Identity & Auth** | `bcrypt` (configurable rounds), 15m access JWT + rotating hashed refresh tokens (reuse revokes chain), **TOTP 2FA + 80-bit recovery codes**, **WebAuthn Passkeys**, **Google & GitHub OAuth 2.0** with CSRF state & MFA gating |
| **Multi-Tenancy & RBAC** | Multi-workspace organizations, live membership verification (`resolveTenant`), instant revocation (`requireActiveUser`), `Admin` / `User` role guards, workspace invites |
| **Billing & Entitlements** | Stripe Hosted Checkout & Customer Portal, raw-body HMAC webhook verification before rate limiters, unique `event_id` deduplication, seat caps, metered usage & dunning states |
| **Async & Integrations** | **Transactional Outbox** (`outbox_events` with jittered backoff & zombie reclamation) + dual SQLite / **PostgreSQL `FOR UPDATE SKIP LOCKED` Job Queue** (`jobs`) with backpressure (`429`/`503`), bounded worker concurrency, and **Admin DLQ Replay** (`/api/v1/admin/jobs/dead`), tenant-scoped **API Keys** (`sk_live_...`), signed **Outbound Webhooks** with SSRF protection (`ssrfGuard.ts`) & deduplication |
| **System Design Resilience** | **ACID `UnitOfWork`** (`BEGIN IMMEDIATE` / PG `PoolClient` + `SAVEPOINT` + deadlock retry), distributed atomic `Idempotency-Key` reservation, **Circuit Breakers + Bounded `Semaphore`** + outbound timeouts on Stripe/OAuth/SMTP/Webhooks, **Tenant-Safe Cache-Aside + Singleflight** (LRU / Redis `SCAN`), **W3C `traceparent` Tracing**, **Prometheus Metrics (`p50/p95/p99`)**, **Graceful Draining (`503` readiness)**, and automated **Backup & Restore Drills (`RPO/RTO`)** |
| **Security & Privacy** | Double-submit CSRF (`csrf_token` / `X-CSRF-Token`), per-caller scoped `Idempotency-Key`, Redis/in-memory IP + per-account rate limiters, production Helmet CSP, **GDPR Art. 20 JSON Export & Art. 17 30-day Purge**, PII-redacted logs & immutable Audit Log viewer |
| **Hybrid SEO & AI Search** | Shared isomorphic SEO registry (`src/seo/seoConfig.ts`), build-time static route prerendering (`scripts/prerender-seo.ts`) + live Express HTML meta injection, `1200x630` Open Graph & Twitter Cards, Schema.org JSON-LD, dynamic `sitemap.xml` / `robots.txt` / `llms.txt`, and `X-Robots-Tag: noindex` protection on workspace/token routes |
| **UI, Docs & i18n** | Hybrid **Vaso Liquid Glass** design system (light/dark), code-split bundles (`< 400 kB`), bilingual **French & Arabic RTL** (`29LT Azahar Display`) documentation with **6 interactive Archify 3.3 diagrams** |

---

## Quickstart

### Prerequisites
- **Node.js** `>= 18` (`v22` / `v24` recommended)
- **npm** `>= 9`

### Run Locally in 4 Commands ($0 Setup)

```bash
git clone https://github.com/yahyanaim/Architecture.git
cd Architecture
npm ci
cp .env.example .env
npm run seed && npm run dev
```

Open **`http://localhost:40001`** in your browser:

| Surface | URL / Credentials |
| :--- | :--- |
| **Web Application** | `http://localhost:40001` |
| **Interactive Docs (`FR` / `AR`)** | `http://localhost:40001/docs` |
| **OpenAPI / Swagger UI (dev)** | `http://localhost:40001/api/v1/docs` |
| **Seeded Demo Admin** | `admin@demo.local` / `Admin1234!` *(Acme Demo Workspace · Pro Plan · 10 seats)* |
| **Seeded Demo Member** | `member@demo.local` / `Member1234!` |

> **Live Cloud Demo:** Try it instantly at **[architecture-topaz-gamma.vercel.app](https://architecture-topaz-gamma.vercel.app)** using the **1-click Demo Admin** button on the sign-in screen.

---

## CLI & Developer Tooling

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Express API + Vite HMR SPA on `http://localhost:40001` with automatic SQLite migrations |
| `npm run doctor` | Audits runtime, `.env`, `JWT_SECRET` strength, 15 SQL migrations, Redis/Stripe/OAuth adapters, and Archify diagrams |
| `npm run seed` | Idempotently seeds `Acme Demo Workspace` (`pro` plan) plus verified `Admin` & `Member` demo accounts |
| `npm run db:reset` | Drops local SQLite dev database, re-applies all migrations, and re-seeds *(hard-blocked in `NODE_ENV=production`)* |
| `npm run db:backup` | Takes a verified online SQLite backup or `pg_dump` snapshot with SHA-256 checksum (see [`DISASTER_RECOVERY.md`](./DISASTER_RECOVERY.md)) |
| `npm run db:restore-drill` | Verifies checksum, restores a backup into an isolated scratch target, runs integrity checks, and reports measured RTO |
| `npm run gen:feature <Name>` | Scaffolds a complete tenant-isolated vertical slice (Entity, Port, SQLite + PG Repositories, Service, Controller, Routes, Migration, Tests) |
| `npm run tunnel` | Shares your local `40001` server over HTTPS via `cloudflared tunnel` |
| `npm run lint` | Runs strict full-project TypeScript verification (`tsc --noEmit`) |
| `npm test` | Executes all **50 Vitest suites (310 tests)** in isolated in-memory databases |
| `npm run build` | Builds optimized code-split Vite SPA (`dist/`), prerenders static SEO HTML shells + `sitemap.xml` / `robots.txt` / `llms.txt`, and bundles servers (`dist-server/` & `api/`) |
| `npm start` | Runs the compiled production server (`NODE_ENV=production`) |

### Scaffolding a New Vertical Slice

```bash
npm run gen:feature Project
```
Generates a tenant-safe (`org_id`-enforced) vertical slice across `domain/`, `infrastructure/` (both SQLite and PostgreSQL adapters), `api/`, and migration files — immediately verified by `tenancy-guard.test.ts` and `architecture-guard.test.ts`.

---

## Project Structure

```text
Architecture/
├── server/
│   ├── config/                 # Centralized env parsing & startup validation (zero process.env elsewhere)
│   ├── domain/                 # Pure business core (zero framework/DB imports)
│   │   ├── entities/           # User, Organization, Membership, Subscription, ApiKey, Webhook, Passkey...
│   │   ├── interfaces/         # Repository & infrastructure port contracts (IUnitOfWork, ICache, IJobQueue...)
│   │   ├── services/           # AuthService, OAuthService, PasskeyService, ProfileService, BillingService...
│   │   └── exceptions/         # Typed domain exceptions mapped cleanly by errorHandler
│   ├── infrastructure/         # Concrete port implementations & composition root
│   │   ├── db/                 # 15 portable SQL migrations + SQLite/PG runners & ACID UnitOfWork
│   │   ├── repositories/       # 13 paired Sqlite* and Pg* adapters + SharedUserRepository facade
│   │   ├── resilience/         # CircuitBreaker (closed/open/half-open) & bounded Semaphore
│   │   ├── modules/            # Modular DI wiring (authModule, billingModule, workspaceModule, systemModule)
│   │   ├── security/           # BcryptPasswordHasher, JwtTokenService, TotpService, ssrfGuard
│   │   ├── seo/                # Express /robots.txt, /sitemap.xml, /llms.txt & SSR head/prerender injector
│   │   ├── cache.ts            # Tenant-safe InMemoryCache (LRU) & RedisCache with singleflight coalescing
│   │   ├── pgQueue.ts          # PostgreSQL FOR UPDATE SKIP LOCKED durable job queue + backpressure + DLQ
│   │   └── webhooks/           # HMAC-signed outbound webhook dispatcher via Transactional Outbox
│   ├── api/                    # Express transport layer (/api/v1)
│   │   ├── middleware/         # authenticate, requireActiveUser, resolveTenant, authorize, csrf, idempotency
│   │   ├── controllers/        # HTTP <-> Domain DTO translation
│   │   └── routes/             # Versioned route definitions, adminJobRoutes (DLQ) & OpenAPI annotations
│   └── app.ts                  # Express middleware lifecycle, draining readiness probe & Prometheus metrics
├── src/
│   ├── components/             # App shell, Header, Footer & Vaso Liquid Glass primitives
│   ├── context/                # Bilingual FR / Arabic RTL LanguageContext
│   ├── features/               # Feature-sliced React modules (auth, workspaces, billing, api-keys, docs...)
│   ├── seo/                    # Isomorphic route SEO metadata, JSON-LD, sitemap & HTML prerender engine
│   └── router.tsx              # Code-split routes, live <head> SEO sync & structural auth/admin guards
├── public/
│   ├── diagrams/               # 6 standalone interactive Archify 3.3 architecture diagrams
│   └── fonts/                  # Self-hosted 29LT Azahar Display Arabic typography
├── scripts/                    # doctor.ts, seed.ts, reset-db.ts, gen-feature.ts, backup-db.ts, restore-drill.ts
├── DISASTER_RECOVERY.md        # RPO/RTO targets, backup automation, restore drill runbook & failover checklist
├── CLAUDE_SAAS_MASTER_PROMPT.md# 4-Gate Principal Architect prompt for Claude Code / AI agents
├── Dockerfile                  # Multi-stage non-root production image with HEALTHCHECK
└── vercel.json                 # Full-stack Vercel SPA + Serverless API routing
```

---

## Automated Architectural Tripwires

Human code review eventually misses a dropped `org_id` filter or an accidental infrastructure import. This repository enforces its architecture mechanically in CI:

- **[`server/architecture-guard.test.ts`](./server/architecture-guard.test.ts)** — Fails if `server/domain/` imports `infrastructure`, `api`, `config`, or DB/HTTP packages, if `server/api/` executes raw DB queries, or if `process.env` appears outside `server/config/`.
- **[`server/tenancy-guard.test.ts`](./server/tenancy-guard.test.ts)** — Discovers every table with an `org_id` column from the live schema and fails if any SQL query omits `org_id` (without a reviewed allowlist justification) or if any tenant route omits `authenticate -> requireActiveUser -> resolveTenant`.
- **[`server/security-audit-regression.test.ts`](./server/security-audit-regression.test.ts)** — Locks down cross-tenant deactivation, scoped idempotency keys, SSRF webhook blocking, OAuth CSRF state, RBAC seat upgrades, and single-use Passkey challenges.
- **[`server/openapi-drift.test.ts`](./server/openapi-drift.test.ts)** — Ensures live Express routes stay synchronized with the OpenAPI specification.
- **[`server/seo.test.ts`](./server/seo.test.ts)** — Verifies `/robots.txt`, `/sitemap.xml`, `/llms.txt`, route-specific Open Graph / JSON-LD / semantic HTML prerendering, secret-token canonical stripping, and `X-Robots-Tag: noindex` enforcement on private routes.
- **[`server/system-design-resilience.test.ts`](./server/system-design-resilience.test.ts)** — Verifies ACID `UnitOfWork` rollback + deadlock retry detection, atomic Outbox + jittered backoff + zombie reclamation, distributed `Idempotency-Key` reservation, queue admission backpressure + DLQ replay, `PgJobQueue` `FOR UPDATE SKIP LOCKED`, `CircuitBreaker` + `Semaphore`, singleflight cache-aside, draining readiness (`503`), W3C `traceparent`, and Prometheus exposition.
- **[`.github/workflows/ci.yml`](./.github/workflows/ci.yml)** — Runs `lint`, `test`, `build`, plus a live `postgres-redis-parity` job against real `postgres:16-alpine` and `redis:7-alpine` containers.

---

## AI Agent Workflow (Claude Code)

This repository includes a dedicated specification-driven prompt system so AI coding agents build **on top of** the Clean Architecture foundation instead of generating messy code:

1. Copy [`CLAUDE_SAAS_MASTER_PROMPT.md`](./CLAUDE_SAAS_MASTER_PROMPT.md) to `CLAUDE.md` (or read [`SAAS_KICKOFF.md`](./SAAS_KICKOFF.md) & [`SAAS_SCENARIO.md`](./SAAS_SCENARIO.md)).
2. Start **Claude Code** — the agent inspects existing modules & test engines first (`STEP 0`), interviews you on your SaaS idea & primary objective (`GATE 0`), produces a **14-Capability Subsystem Activation Matrix (`Active` vs. `Dormant Base`)**, System Design Resilience & Six-Nines reliability targets, and **OWASP ASVS v5.0** security decisions (`GATE 1`), and waits for your approval before coding vertical slices.

---

## Production Deployment

### Switching SQLite → PostgreSQL + Redis
No domain or controller changes are required. Set environment variables in production:

```bash
NODE_ENV=production
JWT_SECRET=<64-char-random-hex-secret>
APP_URL=https://your-domain.com
CORS_ORIGIN=https://your-domain.com
DATABASE_URL=postgres://user:pass@host:5432/dbname
PG_SSL_REJECT_UNAUTHORIZED=true
REDIS_URL=redis://default:pass@host:6379
```

### Docker (Multi-Stage Non-Root)
```bash
docker compose up --build -d
```
Includes a built-in container `HEALTHCHECK` probing `GET /api/v1/health/live` (plus deep DB readiness at `GET /api/v1/health/ready`).

---

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| **[Interactive `/docs`](https://architecture-topaz-gamma.vercel.app/docs)** | Unified 14-section bilingual (`FR` / `AR` RTL) reference with 6 interactive Archify 3.3 diagrams |
| **[`ARCHITECTURE.md`](./ARCHITECTURE.md)** | Deep-dive layer blueprint, request lifecycle, resilience primitives, and microservice extraction guide |
| **[`DISASTER_RECOVERY.md`](./DISASTER_RECOVERY.md)** | RPO/RTO targets, automated SQLite/PostgreSQL backup & restore drills, and failover runbook |
| **[`AUDIT.md`](./AUDIT.md)** | Security & architectural audit remediation ledger (`C1–C6`, `H1–H8`, `M1–M6`) |
| **[`CLAUDE_SAAS_MASTER_PROMPT.md`](./CLAUDE_SAAS_MASTER_PROMPT.md)** | 4-Gate Master Prompt (v4.2 — Clean Architecture + System Design Resilience + Liquid Glass + Six-Nines + OWASP ASVS v5.0) for Claude Code |
| **[`SAAS_KICKOFF.md`](./SAAS_KICKOFF.md)** & **[`SAAS_SCENARIO.md`](./SAAS_SCENARIO.md)** | End-to-end walkthrough of building a vertical SaaS product on this starter |
| **[`BILLING.md`](./BILLING.md)** & **[`JOBS_MESSAGING.md`](./JOBS_MESSAGING.md)** | Stripe webhook state machine, dunning lifecycle, and Outbox/Queue patterns |

---

<div align="center">
  <p>Architected by <strong>Yahia Naim</strong></p>
  <p>
    <a href="https://www.aihubtools.ma">AIHubTools</a> ·
    <a href="https://dev.to/yahyanaim">Dev.to</a> ·
    <a href="https://x.com/yahya_naim">X (Twitter)</a> ·
    <a href="https://www.instagram.com/yahia_naiiiim/">Instagram</a> ·
    <a href="https://www.facebook.com/yaaahya.naim/">Facebook</a>
  </p>
</div>
