const express = require('express');
const settingsController = require('../controllers/settingsController');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', settingsController.getSettings);
router.put('/', requireAdmin, settingsController.updateSettings);

module.exports = router;
