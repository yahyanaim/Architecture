-- 016_resilience_and_outbox: System Design resilience & multi-instance integrity upgrades.
-- Portable SQL (SQLite & PostgreSQL via migratePg.ts):
--   1. Index subscriptions(provider_ref) for Stripe webhook reverse lookups (§2.3).
--   2. Lease columns & backoff scheduling on outbox_events for zombie reclamation (§6.4).
--   3. Tenant scoping (org_id) & job deadlines (expires_at) on jobs for backpressure & fairness (§4.2, §4.4).
--   4. Atomic in-progress status column on idempotency_keys for multi-instance locking (§3.6).
--   5. Unique partial index on webhook_deliveries(endpoint_id, event_id) for outbox dedup (§6.4).

CREATE INDEX IF NOT EXISTS idx_subscriptions_provider_ref ON subscriptions(provider_ref);

ALTER TABLE outbox_events ADD COLUMN locked_by TEXT NULL;
ALTER TABLE outbox_events ADD COLUMN locked_at TEXT NULL;
ALTER TABLE outbox_events ADD COLUMN next_attempt_at TEXT NULL;

ALTER TABLE jobs ADD COLUMN org_id TEXT NULL;
ALTER TABLE jobs ADD COLUMN expires_at TEXT NULL;
CREATE INDEX IF NOT EXISTS idx_jobs_org_status ON jobs(org_id, status);

ALTER TABLE idempotency_keys ADD COLUMN status TEXT NOT NULL DEFAULT 'completed';

CREATE UNIQUE INDEX IF NOT EXISTS idx_webhook_deliveries_ep_event
  ON webhook_deliveries(endpoint_id, event_id)
  WHERE event_id IS NOT NULL;
