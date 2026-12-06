const { getSupabaseAdmin } = require('../config/supabase');

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.sb_access_token) {
    return req.cookies.sb_access_token;
  }
  return null;
}

async function requireAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in as an administrator.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: userData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !userData || !userData.user) {
      return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('id, email, full_name, role, is_active')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (adminError) {
      return res.status(500).json({ error: 'Failed to verify administrator permissions.' });
    }

    if (!adminRecord || !adminRecord.is_active) {
      return res.status(403).json({ error: 'Access denied. This account does not have active admin privileges.' });
    }

    req.admin = adminRecord;
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAdmin, extractToken };
