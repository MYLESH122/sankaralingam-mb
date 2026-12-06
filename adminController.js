const { getSupabaseAdmin } = require('../config/supabase');

async function getOverview(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    const [
      projectsRes,
      skillsRes,
      achievementsRes,
      educationRes,
      experienceRes,
      researchRes,
      messagesRes,
      unreadRes,
      recentMessagesRes,
      profileRes,
    ] = await Promise.all([
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('skills').select('*', { count: 'exact', head: true }),
      supabase.from('achievements').select('*', { count: 'exact', head: true }),
      supabase.from('education').select('*', { count: 'exact', head: true }),
      supabase.from('experience').select('*', { count: 'exact', head: true }),
      supabase.from('research_publications').select('*', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5),
      supabase.from('profile_info').select('name, profile_image_url, resume_name, updated_at').eq('id', 1).maybeSingle(),
    ]);

    return res.json({
      counts: {
        projects: projectsRes.count || 0,
        skills: skillsRes.count || 0,
        achievements: achievementsRes.count || 0,
        education: educationRes.count || 0,
        experience: experienceRes.count || 0,
        research: researchRes.count || 0,
        messages: messagesRes.count || 0,
        unreadMessages: unreadRes.count || 0,
      },
      recentMessages: recentMessagesRes.data || [],
      profileSummary: profileRes.data || {},
    });
  } catch (err) {
    next(err);
  }
}

async function exportBackup(req, res, next) {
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
      messagesRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from('profile_info').select('*').eq('id', 1).maybeSingle(),
      supabase.from('education').select('*').order('display_order', { ascending: true }),
      supabase.from('skills').select('*').order('display_order', { ascending: true }),
      supabase.from('projects').select('*').order('display_order', { ascending: true }),
      supabase.from('achievements').select('*').order('date', { ascending: false }),
      supabase.from('research_publications').select('*').order('created_at', { ascending: false }),
      supabase.from('experience').select('*').order('display_order', { ascending: true }),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    const backup = {
      exportedAt: new Date().toISOString(),
      exportedBy: req.admin.email,
      data: {
        profile: profileRes.data || {},
        education: educationRes.data || [],
        skills: skillsRes.data || [],
        projects: projectsRes.data || [],
        achievements: achievementsRes.data || [],
        research: researchRes.data || [],
        experience: experienceRes.data || [],
        contact_messages: messagesRes.data || [],
        settings: settingsRes.data || {},
      },
    };

    res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    return res.json(backup);
  } catch (err) {
    next(err);
  }
}

module.exports = { getOverview, exportBackup };
