const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/overview', requireAdmin, adminController.getOverview);
router.get('/export', requireAdmin, adminController.exportBackup);

module.exports = router;
