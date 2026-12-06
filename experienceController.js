const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText } = require('../middleware/validate');

async function listExperience(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('experience')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return res.json({ experience: data || [] });
  } catch (err) {
    next(err);
  }
}

function buildExperiencePayload(body) {
  const title = cleanText(body.title, 200);
  if (!title) {
    const err = new Error('Role or activity title is required.');
    err.statusCode = 400;
    throw err;
  }

  return {
    title,
    organisation: cleanText(body.organisation, 200),
    period: cleanText(body.period, 80),
    description: cleanText(body.description, 3000),
    display_order: Number.isFinite(Number(body.display_order)) ? Number(body.display_order) : 0,
  };
}

async function createExperience(req, res, next) {
  try {
    const payload = buildExperiencePayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('experience').insert(payload).select('*').single();
    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Experience entry added.', experience: data });
  } catch (err) {
    next(err);
  }
}

async function updateExperience(req, res, next) {
  try {
    const payload = buildExperiencePayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('experience')
      .update(payload)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return res.status(404).json({ error: 'Experience entry not found.' });
    return res.json({ message: 'Experience entry updated.', experience: data });
  } catch (err) {
    next(err);
  }
}

async function deleteExperience(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('experience').delete().eq('id', req.params.id);
    if (error) throw new Error(error.message);
    return res.json({ message: 'Experience entry deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listExperience, createExperience, updateExperience, deleteExperience };
