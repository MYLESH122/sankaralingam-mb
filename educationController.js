const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText } = require('../middleware/validate');

async function listEducation(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return res.json({ education: data || [] });
  } catch (err) {
    next(err);
  }
}

function buildEducationPayload(body) {
  const title = cleanText(body.title, 200);
  const institution = cleanText(body.institution, 200);
  if (!title || !institution) {
    const err = new Error('Qualification and institution are required.');
    err.statusCode = 400;
    throw err;
  }

  return {
    title,
    institution,
    period: cleanText(body.period, 80),
    details: cleanText(body.details, 500),
    display_order: Number.isFinite(Number(body.display_order)) ? Number(body.display_order) : 0,
  };
}

async function createEducation(req, res, next) {
  try {
    const payload = buildEducationPayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('education').insert(payload).select('*').single();
    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Education entry added.', education: data });
  } catch (err) {
    next(err);
  }
}

async function updateEducation(req, res, next) {
  try {
    const payload = buildEducationPayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('education')
      .update(payload)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return res.status(404).json({ error: 'Education entry not found.' });
    return res.json({ message: 'Education entry updated.', education: data });
  } catch (err) {
    next(err);
  }
}

async function deleteEducation(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('education').delete().eq('id', req.params.id);
    if (error) throw new Error(error.message);
    return res.json({ message: 'Education entry deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listEducation, createEducation, updateEducation, deleteEducation };
