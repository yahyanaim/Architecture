import 'dotenv/config';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import Database from 'better-sqlite3';

// ============================================================================
// Isolated Backup Restore Verification Drill (System Design §5.3 & §8.2).
//
// Verifies a backup artifact in an isolated temporary directory without ever
// touching the live database:
//   1. Checks SHA-256 checksum manifest (if present).
//   2. Copies snapshot into an isolated temp path.
//   3. Runs SQLite `PRAGMA integrity_check`, confirms `schema_migrations`
//      exists, and reports table row counts + measured RTO duration.
// ============================================================================

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function main() {
  const backupFile = process.argv[2];
  if (!backupFile) {
    console.error('Usage: npm run db:restore-drill -- <path-to-backup.db>');
    process.exit(1);
  }

  const resolved = path.resolve(backupFile);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Backup file not found: ${resolved}`);
  }

  const start = Date.now();
  const shaPath = `${resolved}.sha256`;
  if (fs.existsSync(shaPath)) {
    const expected = fs.readFileSync(shaPath, 'utf8').trim().split(/\s+/)[0];
    const actual = sha256File(resolved);
    if (expected !== actual) {
      throw new Error(`Checksum mismatch! expected=${expected} actual=${actual}`);
    }
    console.log('[restore-drill] SHA-256 checksum verified');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arch-restore-drill-'));
  const isolatedDbPath = path.join(tmpDir, 'restored.db');

  try {
    fs.copyFileSync(resolved, isolatedDbPath);
    const db = new Database(isolatedDbPath, { readonly: true });
    try {
      const integrity = db.pragma('integrity_check') as Array<{ integrity_check: string }>;
      if (integrity[0]?.integrity_check !== 'ok') {
        throw new Error(`SQLite integrity_check failed: ${JSON.stringify(integrity)}`);
      }
      const migrations = db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get() as { n: number };
      const orgs = db.prepare('SELECT COUNT(*) AS n FROM organizations').get() as { n: number };
      const users = db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number };

      const rtoMs = Date.now() - start;
      console.log(
        JSON.stringify(
          {
            status: 'PASS',
            integrity: 'ok',
            migrations: migrations.n,
            organizations: orgs.n,
            users: users.n,
            measuredRtoMs: rtoMs,
          },
          null,
          2
        )
      );
    } finally {
      db.close();
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[restore-drill] FAILED:', err instanceof Error ? err.message : err);
  process.exit(1);
});
