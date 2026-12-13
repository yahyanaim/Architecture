# Disaster Recovery & Backup Runbook (System Design §5.3)

## Recovery Objectives (Baseline Targets)
| Tier | RPO (Max Data Loss) | RTO (Max Recovery Duration) | Backup Mechanism |
| :--- | :---: | :---: | :--- |
| **SQLite (Single-Node Pilot)** | ≤ 24 hours (or hourly cron) | ≤ 15 minutes | `npm run db:backup` (online WAL-safe `.backup()` + SHA-256) |
| **PostgreSQL (Managed Cloud SaaS)** | ≤ 5 minutes (PITR WAL archiving) | ≤ 30 minutes | Managed PITR + scheduled encrypted off-site `pg_dump --format=custom` |

## Backup & Isolated Restore Verification Commands
```bash
# 1. Create an online backup + SHA-256 checksum manifest
npm run db:backup

# 2. Verify restore integrity in an isolated temp environment (zero live impact)
npm run db:restore-drill -- data/backups/sqlite-backup-<timestamp>.db
```

## Recovery Order (Severe Incident)
1. **Freeze writes / enable maintenance mode** at the reverse proxy or load balancer.
2. **Verify credentials & secrets** (`JWT_SECRET`, `DATABASE_URL`, `REDIS_URL`, `STRIPE_WEBHOOK_SECRET`, S3 keys).
3. **Provision clean target database** and restore the latest verified off-site encrypted backup (`pg_restore` or SQLite snapshot).
4. **Verify data integrity** (`PRAGMA integrity_check` / row counts / `schema_migrations` version) before opening traffic.
5. **Run migrations & health checks** (`npm run doctor`, `GET /api/v1/health/ready` returning `200`).
6. **Re-enable traffic & inspect DLQ** (`GET /api/v1/admin/jobs/dead`) to replay any interrupted async jobs safely.
