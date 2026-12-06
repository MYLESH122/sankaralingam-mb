const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  supabaseStorageBucket: (process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-media').trim(),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
};

function getMissingEnvVars() {
  const required = [
    ['SUPABASE_URL', env.supabaseUrl],
    ['SUPABASE_ANON_KEY', env.supabaseAnonKey],
    ['SUPABASE_SERVICE_ROLE_KEY', env.supabaseServiceRoleKey],
  ];
  return required
    .filter(([, value]) => !value || value.includes('your-project-id') || value.includes('your-supabase-'))
    .map(([key]) => key);
}

env.isSupabaseConfigured = () => getMissingEnvVars().length === 0;
env.getMissingEnvVars = getMissingEnvVars;

module.exports = env;
