const { getSupabaseAdmin, uploadToStorage, deleteFromStorage } = require('../config/supabase');
const { cleanText, isValidOptionalUrl, parseTechList } = require('../middleware/validate');

async function listProjects(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    let items = data || [];
    const search = cleanText(req.query.search, 120).toLowerCase();
    const category = cleanText(req.query.category, 100);

    if (search) {
      items = items.filter((p) =>
        `${p.title} ${p.description} ${p.category} ${(p.tech || []).join(' ')}`
          .toLowerCase()
          .includes(search)
      );
    }
    if (category) {
      items = items.filter((p) => p.category === category);
    }

    return res.json({ projects: items });
  } catch (err) {
    next(err);
  }
}

function buildProjectPayload(body) {
  const title = cleanText(body.title, 180);
  if (!title) {
    const err = new Error('Project title is required.');
    err.statusCode = 400;
    throw err;
  }

  const github_url = cleanText(body.github_url ?? body.github, 500);
  const demo_url = cleanText(body.demo_url ?? body.demo, 500);
  const docs_url = cleanText(body.docs_url ?? body.docs, 500);

  if (!isValidOptionalUrl(github_url) || !isValidOptionalUrl(demo_url) || !isValidOptionalUrl(docs_url)) {
    const err = new Error('Project URLs must start with http:// or https://.');
    err.statusCode = 400;
    throw err;
  }

  return {
    title,
    category: cleanText(body.category, 100),
    status: cleanText(body.status, 100),
    tech: parseTechList(body.tech),
    description: cleanText(body.description, 3000),
    github_url,
    demo_url,
    docs_url,
    display_order: Number.isFinite(Number(body.display_order)) ? Number(body.display_order) : 0,
  };
}

async function createProject(req, res, next) {
  let uploaded = null;
  try {
    const payload = buildProjectPayload(req.body);
    if (req.file) {
      uploaded = await uploadToStorage(req.file, 'projects');
      payload.image_url = uploaded.url;
      payload.image_path = uploaded.path;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('projects')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.status(201).json({ message: 'Project created.', project: data });
  } catch (err) {
    if (uploaded) await deleteFromStorage(uploaded.path);
    next(err);
  }
}

async function updateProject(req, res, next) {
  let uploaded = null;
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: findErr } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (findErr) throw new Error(findErr.message);
    if (!existing) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const payload = buildProjectPayload(req.body);

    if (req.file) {
      uploaded = await uploadToStorage(req.file, 'projects');
      payload.image_url = uploaded.url;
      payload.image_path = uploaded.path;
    } else if (req.body.remove_image === 'true') {
      payload.image_url = null;
      payload.image_path = null;
    }

    const { data, error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);

    if ((uploaded || req.body.remove_image === 'true') && existing.image_path) {
      await deleteFromStorage(existing.image_path);
    }

    return res.json({ message: 'Project updated.', project: data });
  } catch (err) {
    if (uploaded) await deleteFromStorage(uploaded.path);
    next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: findErr } = await supabase
      .from('projects')
      .select('id, image_path')
      .eq('id', id)
      .maybeSingle();

    if (findErr) throw new Error(findErr.message);
    if (!existing) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);

    if (existing.image_path) {
      await deleteFromStorage(existing.image_path);
    }

    return res.json({ message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listProjects, createProject, updateProject, deleteProject };
