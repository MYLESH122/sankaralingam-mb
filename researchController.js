const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText, isValidOptionalUrl } = require('../middleware/validate');

async function listResearch(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('research_publications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return res.json({ research: data || [] });
  } catch (err) {
    next(err);
  }
}

function buildResearchPayload(body) {
  const title = cleanText(body.title, 220);
  if (!title) {
    const err = new Error('Research title is required.');
    err.statusCode = 400;
    throw err;
  }

  const url = cleanText(body.url, 500);
  if (!isValidOptionalUrl(url)) {
    const err = new Error('Publication URL must start with http:// or https://.');
    err.statusCode = 400;
    throw err;
  }

  return {
    title,
    venue: cleanText(body.venue, 200),
    date: cleanText(body.date, 60),
    url,
    description: cleanText(body.description, 3000),
  };
}

async function createResearch(req, res, next) {
  try {
    const payload = buildResearchPayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('research_publications')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Research item added.', research: data });
  } catch (err) {
    next(err);
  }
}

async function updateResearch(req, res, next) {
  try {
    const payload = buildResearchPayload(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('research_publications')
      .update(payload)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return res.status(404).json({ error: 'Research item not found.' });
    return res.json({ message: 'Research item updated.', research: data });
  } catch (err) {
    next(err);
  }
}

async function deleteResearch(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('research_publications').delete().eq('id', req.params.id);
    if (error) throw new Error(error.message);
    return res.json({ message: 'Research item deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listResearch, createResearch, updateResearch, deleteResearch };
