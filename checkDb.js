const env = require('../config/env');
const { getSupabaseAdmin } = require('../config/supabase');

async function main() {
  if (!env.isSupabaseConfigured()) {
    console.error(`Missing .env variables: ${env.getMissingEnvVars().join(', ')}`);
    process.exit(1);
  }

  const supabase = getSupabaseAdmin();
  const tables = [
    'admin_users',
    'profile_info',
    'projects',
    'skills',
    'achievements',
    'education',
    'experience',
    'research_publications',
    'contact_messages',
    'website_settings',
  ];

  console.log('\nChecking Supabase tables...\n');
  for (const table of tables) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.error(`  [ERROR] ${table}: ${error.message}`);
    } else {
      console.log(`  [OK]    ${table} (${count ?? 0} rows)`);
    }
  }

  const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
  if (bucketErr) {
    console.error(`  [ERROR] Storage buckets: ${bucketErr.message}`);
  } else {
    const found = (buckets || []).some((b) => b.id === env.supabaseStorageBucket);
    console.log(
      found
        ? `  [OK]    Storage bucket "${env.supabaseStorageBucket}" exists`
        : `  [WARN]  Storage bucket "${env.supabaseStorageBucket}" not found — run database/schema.sql`
    );
  }
  console.log('');
}

main().catch((err) => {
  console.error('Database check failed:', err.message);
  process.exit(1);
});
