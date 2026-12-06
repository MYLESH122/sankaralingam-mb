const { getSupabaseAdmin } = require('../config/supabase');

async function getFullPortfolio(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    const [
      profileRes,
      educationRes,
      skillsRes,
      projectsRes,
      achievementsRes,
      researchRes,
      experienceRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from('profile_info').select('*').eq('id', 1).maybeSingle(),
      supabase.from('education').select('*').order('display_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('skills').select('*').order('display_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('projects').select('*').order('display_order', { ascending: true }).order('created_at', { ascending: false }),
      supabase.from('achievements').select('*').order('date', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('research_publications').select('*').order('created_at', { ascending: false }),
      supabase.from('experience').select('*').order('display_order', { ascending: true }).order('created_at', { ascending: false }),
      supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    const errors = [
      profileRes.error,
      educationRes.error,
      skillsRes.error,
      projectsRes.error,
      achievementsRes.error,
      researchRes.error,
      experienceRes.error,
      settingsRes.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      throw new Error(errors[0].message);
    }

    return res.json({
      profile: profileRes.data || {},
      education: educationRes.data || [],
      skills: skillsRes.data || [],
      projects: projectsRes.data || [],
      achievements: achievementsRes.data || [],
      research: researchRes.data || [],
      experience: experienceRes.data || [],
      settings: settingsRes.data || {},
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getFullPortfolio };
