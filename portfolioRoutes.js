const express = require('express');
const env = require('../config/env');
const { getSupabaseAdmin } = require('../config/supabase');
const { getFullPortfolio } = require('../controllers/portfolioController');

const router = express.Router();

router.get('/health', async (req, res) => {
  if (!env.isSupabaseConfigured()) {
    return res.status(503).json({
      status: 'unconfigured',
      message: 'Supabase environment variables are missing.',
      missing: env.getMissingEnvVars(),
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('website_settings').select('id').eq('id', 1).maybeSingle();
    if (error) {
      return res.status(500).json({
        status: 'db_error',
        message: error.message,
      });
    }
    return res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/portfolio', getFullPortfolio);

module.exports = router;
