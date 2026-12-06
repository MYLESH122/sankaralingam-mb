const path = require('path');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

let supabaseAdmin = null;
let supabasePublic = null;

if (env.isSupabaseConfigured()) {
  const clientOptions = {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  };

  supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, clientOptions);
  supabasePublic = createClient(env.supabaseUrl, env.supabaseAnonKey, clientOptions);
}

function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    const missing = env.getMissingEnvVars().join(', ');
    const err = new Error(
      `Supabase is not configured yet. Missing environment variables: ${missing}. Copy .env.example to .env and add your Supabase keys.`
    );
    err.statusCode = 503;
    throw err;
  }
  return supabaseAdmin;
}

function getSupabasePublic() {
  if (!supabasePublic) {
    const missing = env.getMissingEnvVars().join(', ');
    const err = new Error(
      `Supabase is not configured yet. Missing environment variables: ${missing}.`
    );
    err.statusCode = 503;
    throw err;
  }
  return supabasePublic;
}

function sanitizeExt(filename, mimetype) {
  const ext = path.extname(filename || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
  if (ext && ['.jpg', '.jpeg', '.png', '.webp', '.pdf'].includes(ext)) {
    return ext;
  }
  const map = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
  };
  return map[mimetype] || '.bin';
}

async function uploadToStorage(file, folder) {
  const client = getSupabaseAdmin();
  const ext = sanitizeExt(file.originalname, file.mimetype);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error } = await client.storage
    .from(env.supabaseStorageBucket)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    const err = new Error(`File upload failed: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }

  const { data } = client.storage
    .from(env.supabaseStorageBucket)
    .getPublicUrl(storagePath);

  return {
    path: storagePath,
    url: data.publicUrl,
  };
}

async function deleteFromStorage(storagePath) {
  if (!storagePath) return;
  const client = getSupabaseAdmin();
  const { error } = await client.storage
    .from(env.supabaseStorageBucket)
    .remove([storagePath]);

  if (error) {
    console.warn(`Warning: could not remove old file "${storagePath}": ${error.message}`);
  }
}

module.exports = {
  getSupabaseAdmin,
  getSupabasePublic,
  uploadToStorage,
  deleteFromStorage,
};
