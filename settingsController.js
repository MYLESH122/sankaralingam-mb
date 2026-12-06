const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText } = require('../middleware/validate');

async function getSettings(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return res.json({ settings: data || {} });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const default_theme = req.body.default_theme === 'dark' ? 'dark' : 'light';
    const payload = {
      id: 1,
      site_title: cleanText(req.body.site_title, 160) || 'Portfolio',
      site_description: cleanText(req.body.site_description, 320),
      brand_name: cleanText(req.body.brand_name, 80) || 'PORTFOLIO',
      hero_eyebrow: cleanText(req.body.hero_eyebrow, 160),
      footer_text: cleanText(req.body.footer_text, 200),
      default_theme,
      contact_form_enabled: req.body.contact_form_enabled !== false,
      show_certifications: req.body.show_certifications !== false,
      show_research: req.body.show_research !== false,
      show_experience: req.body.show_experience !== false,
    };

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('website_settings')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.json({ message: 'Website settings saved.', settings: data });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings };
