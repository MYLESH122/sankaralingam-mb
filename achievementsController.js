const { getSupabaseAdmin, uploadToStorage, deleteFromStorage } = require('../config/supabase');
const { cleanText } = require('../middleware/validate');

const ALLOWED_CATEGORIES = [
  'Awards',
  'Hackathons',
  'Technical Events',
  'Workshops',
  'Certifications',
  'Courses',
];

async function listAchievements(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const category = cleanText(req.query.category, 80);

    let query = supabase
      .from('achievements')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return res.json({ achievements: data || [] });
  } catch (err) {
    next(err);
  }
}

function buildAchievementPayload(body) {
  const title = cleanText(body.title, 200);
  if (!title) {
    const err = new Error('Achievement title is required.');
    err.statusCode = 400;
    throw err;
  }

  const category = cleanText(body.category, 80) || 'Awards';
  if (!ALLOWED_CATEGORIES.includes(category)) {
    const err = new Error(`Invalid category. Allowed: ${ALLOWED_CATEGORIES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  return {
    title,
    category,
    event: cleanText(body.event, 200),
    date: cleanText(body.date, 40),
    description: cleanText(body.description, 3000),
  };
}

async function createAchievement(req, res, next) {
  let uploaded = null;
  try {
    const payload = buildAchievementPayload(req.body);
    if (req.file) {
      uploaded = await uploadToStorage(req.file, 'achievements');
      payload.file_url = uploaded.url;
      payload.file_path = uploaded.path;
      payload.file_name = cleanText(req.file.originalname, 200);
      payload.file_type = req.file.mimetype;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('achievements')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Achievement added.', achievement: data });
  } catch (err) {
    if (uploaded) await deleteFromStorage(uploaded.path);
    next(err);
  }
}

async function updateAchievement(req, res, next) {
  let uploaded = null;
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: findErr } = await supabase
      .from('achievements')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (findErr) throw new Error(findErr.message);
    if (!existing) return res.status(404).json({ error: 'Achievement not found.' });

    const payload = buildAchievementPayload(req.body);
    if (req.file) {
      uploaded = await uploadToStorage(req.file, 'achievements');
      payload.file_url = uploaded.url;
      payload.file_path = uploaded.path;
      payload.file_name = cleanText(req.file.originalname, 200);
      payload.file_type = req.file.mimetype;
    } else if (req.body.remove_file === 'true') {
      payload.file_url = null;
      payload.file_path = null;
      payload.file_name = '';
      payload.file_type = '';
    }

    const { data, error } = await supabase
      .from('achievements')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    if ((uploaded || req.body.remove_file === 'true') && existing.file_path) {
      await deleteFromStorage(existing.file_path);
    }

    return res.json({ message: 'Achievement updated.', achievement: data });
  } catch (err) {
    if (uploaded) await deleteFromStorage(uploaded.path);
    next(err);
  }
}

async function deleteAchievement(req, res, next) {
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: findErr } = await supabase
      .from('achievements')
      .select('id, file_path')
      .eq('id', id)
      .maybeSingle();

    if (findErr) throw new Error(findErr.message);
    if (!existing) return res.status(404).json({ error: 'Achievement not found.' });

    const { error } = await supabase.from('achievements').delete().eq('id', id);
    if (error) throw new Error(error.message);

    if (existing.file_path) {
      await deleteFromStorage(existing.file_path);
    }

    return res.json({ message: 'Achievement deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
};
