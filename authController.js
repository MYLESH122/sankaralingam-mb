const env = require('../config/env');
const { getSupabaseAdmin, getSupabasePublic } = require('../config/supabase');
const { cleanText, isValidEmail } = require('../middleware/validate');

function isSecureRequest(req) {
  return (
    env.cookieSecure ||
    req.secure ||
    String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
  );
}

function setAuthCookies(req, res, session) {
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
    maxAge: (session.expires_in || 3600) * 1000,
  };
  res.cookie('sb_access_token', session.access_token, cookieOptions);
}

function clearAuthCookies(req, res) {
  res.clearCookie('sb_access_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    path: '/',
  });
}

async function login(req, res, next) {
  try {
    const email = cleanText(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const supabasePublic = getSupabasePublic();
    const { data, error } = await supabasePublic.auth.signInWithPassword({ email, password });

    if (error || !data || !data.session || !data.user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: adminRecord, error: adminError } = await supabaseAdmin
      .from('admin_users')
      .select('id, email, full_name, role, is_active')
      .eq('id', data.user.id)
      .maybeSingle();

    if (adminError) {
      return res.status(500).json({ error: 'Could not verify administrator account.' });
    }

    if (!adminRecord || !adminRecord.is_active) {
      return res.status(403).json({
        error: 'This account is not authorized as an active administrator.',
      });
    }

    setAuthCookies(req, res, data.session);

    return res.json({
      message: 'Login successful.',
      admin: adminRecord,
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  clearAuthCookies(req, res);
  return res.json({ message: 'Logged out successfully.' });
}

async function me(req, res) {
  return res.json({ admin: req.admin });
}

async function changePassword(req, res, next) {
  try {
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.auth.admin.updateUserById(req.admin.id, {
      password: newPassword,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me, changePassword };
