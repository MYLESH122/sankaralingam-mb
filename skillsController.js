const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText } = require('../middleware/validate');

async function listSkills(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return res.json({ skills: data || [] });
  } catch (err) {
    next(err);
  }
}

async function createSkill(req, res, next) {
  try {
    const name = cleanText(req.body.name || req.body.skill, 80);
    if (!name) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }

    const category = cleanText(req.body.category, 60) || 'General';
    const display_order = Number.isFinite(Number(req.body.display_order)) ? Number(req.body.display_order) : 0;

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('skills')
      .select('id')
      .ilike('name', name)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ error: 'This skill already exists.' });
    }

    const { data, error } = await supabase
      .from('skills')
      .insert({ name, category, display_order })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Skill added.', skill: data });
  } catch (err) {
    next(err);
  }
}

async function updateSkill(req, res, next) {
  try {
    const { id } = req.params;
    const name = cleanText(req.body.name || req.body.skill, 80);
    if (!name) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }

    const category = cleanText(req.body.category, 60) || 'General';
    const display_order = Number.isFinite(Number(req.body.display_order)) ? Number(req.body.display_order) : 0;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('skills')
      .update({ name, category, display_order })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return res.status(404).json({ error: 'Skill not found.' });
    return res.json({ message: 'Skill updated.', skill: data });
  } catch (err) {
    next(err);
  }
}

async function deleteSkill(req, res, next) {
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return res.json({ message: 'Skill deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listSkills, createSkill, updateSkill, deleteSkill };
