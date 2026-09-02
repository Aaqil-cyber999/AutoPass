import { getSupabase } from './client.js';

/**
 * Recommended approach:
 *
 * 1. Open your Supabase project -> SQL Editor.
 * 2. Paste the contents of `supabase/migrations/0001_schema.sql` and Run.
 *
 * This script exists as a convenience that attempts to run each migration
 * statement through the `exec_sql` RPC. If that RPC is not available
 * (default), it prints the statement so you can run it manually.
 */
export async function runMigrations() {
  const supabase = getSupabase();
  console.log(
    'migrate.ts requires the exec_sql RPC helper. Recommended path: run supabase/migrations/0001_schema.sql in the Supabase SQL Editor.'
  );

  const installed = await supabase.rpc('exec_sql', { sql_query: 'SELECT 1' });
  console.log('exec_sql RPC availability:', installed.error ? 'NOT INSTALLED (use the .sql file instead)' : 'OK');
}

if (process.argv[1]?.includes('migrate')) {
  runMigrations().catch(console.error);
}