import fs from 'fs';
import path from 'path';
import pg from 'pg';

/**
 * Applies every supabase/migrations/NNNN_*.sql file in order to a Postgres/Supabase database.
 * Each file must be idempotent (IF NOT EXISTS / DROP POLICY IF EXISTS ...).
 *
 * Usage (URI is parsed manually so passwords with @ " etc. work):
 *   DATABASE_URL=postgresql://user:pass@host:port/db npm run db:apply-schema
 */
const migrationsDir = path.resolve(__dirname, '../../supabase/migrations');

function parseDbUrl(url: string): pg.ClientConfig {
  const m = url.match(/^postgres(?:ql)?:\/\/([^:]+):([^@]*)@([^:]+):(\d+)\/(.+)$/);
  if (!m) {
    throw new Error('Could not parse DATABASE_URL (expected postgresql://user:pass@host:port/db)');
  }
  return {
    user: decodeURIComponent(m[1]),
    password: decodeURIComponent(m[2]),
    host: m[3],
    port: Number(m[4]),
    database: m[5],
  };
}

async function main() {
  const url = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;
  if (!url) {
    console.error('ERROR: Set DATABASE_URL (or SUPABASE_DB_URL) to your Postgres connection string.');
    process.exit(1);
  }

  const config = parseDbUrl(url);
  const client = new pg.Client(config);
  await client.connect();
  console.log(`Connected to ${config.host}:${config.port}/${config.database}.`);

  const migrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => /^\d{4}_.*\.sql$/.test(f))
    .sort();

  if (migrationFiles.length === 0) {
    console.error(`No migration files found in ${migrationsDir}`);
    process.exit(1);
  }

  for (const file of migrationFiles) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    // Simple-query protocol handles multi-statement scripts when no parameters are passed.
    await client.query(sql);
    console.log(`Applied ${file}`);
  }
  console.log('Schema up to date.');

  await client.end();
}

main().catch((err) => {
  console.error('Schema apply failed:', err.message);
  process.exit(1);
});