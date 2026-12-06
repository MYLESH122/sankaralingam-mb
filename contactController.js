const { getSupabaseAdmin } = require('../config/supabase');
const { cleanText, isValidEmail } = require('../middleware/validate');

async function submitMessage(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    const { data: settings } = await supabase
      .from('website_settings')
      .select('contact_form_enabled')
      .eq('id', 1)
      .maybeSingle();

    if (settings && settings.contact_form_enabled === false) {
      return res.status(403).json({ error: 'The contact form is currently disabled by the administrator.' });
    }

    const sender_name = cleanText(req.body.sender_name ?? req.body.name, 100);
    const sender_email = cleanText(req.body.sender_email ?? req.body.email, 150);
    const subject = cleanText(req.body.subject, 160) || 'Portfolio Enquiry';
    const message = cleanText(req.body.message, 3000);

    if (!sender_name) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!isValidEmail(sender_email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ error: 'Please write a message (at least 5 characters).' });
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .insert({ sender_name, sender_email, subject, message })
      .select('id, created_at')
      .single();

    if (error) throw new Error(error.message);

    return res.status(201).json({
      message: 'Your message has been sent and saved successfully.',
      id: data.id,
      created_at: data.created_at,
    });
  } catch (err) {
    next(err);
  }
}

async function listMessages(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (req.query.unread === 'true') {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return res.json({ messages: data || [] });
  } catch (err) {
    next(err);
  }
}

async function toggleMessageRead(req, res, next) {
  try {
    const is_read = Boolean(req.body.is_read);
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('contact_messages')
      .update({ is_read })
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ message: 'Message status updated.', contactMessage: data });
  } catch (err) {
    next(err);
  }
}

async function deleteMessage(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('contact_messages').delete().eq('id', req.params.id);
    if (error) throw new Error(error.message);
    return res.json({ message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitMessage, listMessages, toggleMessageRead, deleteMessage };
