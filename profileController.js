const { getSupabaseAdmin, uploadToStorage, deleteFromStorage } = require('../config/supabase');
const { cleanText, isValidEmail, isValidOptionalUrl } = require('../middleware/validate');

async function getProfile(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('profile_info').select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(error.message);
    return res.json({ profile: data || {} });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const email = cleanText(req.body.email, 160);
    const linkedin = cleanText(req.body.linkedin, 500);
    const github = cleanText(req.body.github, 500);

    if (email && !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid contact email address.' });
    }
    if (!isValidOptionalUrl(linkedin)) {
      return res.status(400).json({ error: 'LinkedIn URL must start with http:// or https://.' });
    }
    if (!isValidOptionalUrl(github)) {
      return res.status(400).json({ error: 'GitHub URL must start with http:// or https://.' });
    }

    const name = cleanText(req.body.name, 120);
    if (!name) {
      return res.status(400).json({ error: 'Name is required.' });
    }

    const payload = {
      id: 1,
      name,
      title: cleanText(req.body.title, 200),
      college: cleanText(req.body.college, 200),
      department: cleanText(req.body.department, 160),
      year: cleanText(req.body.year, 80),
      graduation: cleanText(req.body.graduation, 80),
      cgpa: cleanText(req.body.cgpa, 40),
      location: cleanText(req.body.location, 160),
      intro: cleanText(req.body.intro, 1200),
      about: cleanText(req.body.about, 4000),
      email,
      phone: cleanText(req.body.phone, 50),
      linkedin,
      github,
    };

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('profile_info')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.json({ message: 'Profile updated successfully.', profile: data });
  } catch (err) {
    next(err);
  }
}

async function uploadProfilePhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please choose an image file (JPG, PNG, or WEBP).' });
    }

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('profile_info')
      .select('profile_image_path')
      .eq('id', 1)
      .maybeSingle();

    const uploaded = await uploadToStorage(req.file, 'profile');

    const { data, error } = await supabase
      .from('profile_info')
      .update({
        profile_image_url: uploaded.url,
        profile_image_path: uploaded.path,
      })
      .eq('id', 1)
      .select('*')
      .single();

    if (error) {
      await deleteFromStorage(uploaded.path);
      throw new Error(error.message);
    }

    if (existing && existing.profile_image_path) {
      await deleteFromStorage(existing.profile_image_path);
    }

    return res.json({ message: 'Profile photo uploaded.', profile: data });
  } catch (err) {
    next(err);
  }
}

async function deleteProfilePhoto(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('profile_info')
      .select('profile_image_path')
      .eq('id', 1)
      .maybeSingle();

    if (existing && existing.profile_image_path) {
      await deleteFromStorage(existing.profile_image_path);
    }

    const { data, error } = await supabase
      .from('profile_info')
      .update({ profile_image_url: null, profile_image_path: null })
      .eq('id', 1)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.json({ message: 'Profile photo removed.', profile: data });
  } catch (err) {
    next(err);
  }
}

async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF file to upload.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('profile_info')
      .select('resume_path')
      .eq('id', 1)
      .maybeSingle();

    const uploaded = await uploadToStorage(req.file, 'resume');
    const updatedLabel = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const { data, error } = await supabase
      .from('profile_info')
      .update({
        resume_url: uploaded.url,
        resume_path: uploaded.path,
        resume_name: cleanText(req.file.originalname, 200) || 'Resume.pdf',
        resume_updated_at: updatedLabel,
      })
      .eq('id', 1)
      .select('*')
      .single();

    if (error) {
      await deleteFromStorage(uploaded.path);
      throw new Error(error.message);
    }

    if (existing && existing.resume_path) {
      await deleteFromStorage(existing.resume_path);
    }

    return res.json({ message: 'Resume uploaded successfully.', profile: data });
  } catch (err) {
    next(err);
  }
}

async function deleteResume(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('profile_info')
      .select('resume_path')
      .eq('id', 1)
      .maybeSingle();

    if (existing && existing.resume_path) {
      await deleteFromStorage(existing.resume_path);
    }

    const { data, error } = await supabase
      .from('profile_info')
      .update({
        resume_url: null,
        resume_path: null,
        resume_name: '',
        resume_updated_at: '',
      })
      .eq('id', 1)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return res.json({ message: 'Resume deleted.', profile: data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  deleteProfilePhoto,
  uploadResume,
  deleteResume,
};
