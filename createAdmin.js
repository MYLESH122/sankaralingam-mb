const readline = require('readline');
const env = require('../config/env');
const { getSupabaseAdmin } = require('../config/supabase');

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

async function main() {
  if (!env.isSupabaseConfigured()) {
    console.error(
      `Cannot create admin: missing .env keys (${env.getMissingEnvVars().join(', ')}).`
    );
    console.error('Please copy .env.example to .env and fill in your Supabase credentials first.');
    process.exit(1);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('\n=== Create Portfolio Admin Account ===\n');
    const fullName = (await ask(rl, 'Full Name (e.g. Sankaralingam): ')) || 'Sankaralingam';
    const email = (await ask(rl, 'Admin Email: ')).toLowerCase();
    const password = await ask(rl, 'Admin Password (min 8 characters): ');

    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const supabase = getSupabaseAdmin();

    // Check if user already exists in Supabase Auth
    const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
    if (listErr) throw new Error(listErr.message);

    let authUser = (listData.users || []).find((u) => (u.email || '').toLowerCase() === email);

    if (authUser) {
      console.log(`Found existing Supabase Auth user for ${email}. Updating password and admin role...`);
      const { error: updateErr } = await supabase.auth.admin.updateUserById(authUser.id, {
        password,
        email_confirm: true,
      });
      if (updateErr) throw new Error(updateErr.message);
    } else {
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (createErr) throw new Error(createErr.message);
      authUser = created.user;
    }

    const { error: upsertErr } = await supabase.from('admin_users').upsert(
      {
        id: authUser.id,
        email,
        full_name: fullName,
        role: 'admin',
        is_active: true,
      },
      { onConflict: 'id' }
    );

    if (upsertErr) throw new Error(upsertErr.message);

    console.log(`\nSuccess! Admin user "${email}" is ready.`);
    console.log('You can now log in at http://localhost:' + env.port + '/admin/dashboard.html\n');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('\nError:', err.message);
  process.exit(1);
});
