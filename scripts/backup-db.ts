import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import Database from 'better-sqlite3';
import { DATABASE_URL, DATA_DIR, DB_PATH } from '../server/config/index';

// ============================================================================
// Online Database Backup Utility (System Design §5.3 Disaster Recovery).
//
// - SQLite: uses better-sqlite3's online `.backup()` API (WAL-safe, zero locks).
// - PostgreSQL: invokes `pg_dump --format=custom` into a timestamped dump file.
// - Writes a companion `.sha256` manifest so restores can verify integrity.
// ============================================================================

async function main() {
  const backupDir = path.resolve(
    process.argv[2] || path.join(DATA_DIR || path.resolve(process.cwd(), 'data'), 'backups')
  );
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');

  if (DATABASE_URL) {
    const outFile = path.join(backupDir, `pg-backup-${stamp}.dump`);
    console.log(`[backup] running pg_dump -> ${outFile}`);
    execFileSync('pg_dump', ['--format=custom', '--no-owner', '--no-acl', '-f', outFile, DATABASE_URL], {
      stdio: 'inherit',
    });
    const hash = sha256File(outFile);
    fs.writeFileSync(`${outFile}.sha256`, `${hash}  ${path.basename(outFile)}\n`, 'utf8');
    console.log(`[backup] completed (sha256=${hash.slice(0, 16)}...)`);
    return;
  }

  const sourcePath = DB_PATH
    ? path.resolve(DB_PATH)
    : path.join(DATA_DIR || path.resolve(process.cwd(), 'data'), 'app.db');
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`SQLite database not found at ${sourcePath}`);
  }

  const outFile = path.join(backupDir, `sqlite-backup-${stamp}.db`);
  const srcDb = new Database(sourcePath, { readonly: true });
  try {
    await srcDb.backup(outFile);
  } finally {
    srcDb.close();
  }

  const hash = sha256File(outFile);
  fs.writeFileSync(`${outFile}.sha256`, `${hash}  ${path.basename(outFile)}\n`, 'utf8');
  console.log(`[backup] SQLite online backup completed -> ${outFile} (sha256=${hash.slice(0, 16)}...)`);
}

function sha256File(filePath: string): string {
  const bytes = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

main().catch((err) => {
  console.error('[backup] failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
